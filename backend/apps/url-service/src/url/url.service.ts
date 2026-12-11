import { Injectable, HttpException, HttpStatus, NotFoundException, ConflictException, BadRequestException, GoneException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { nanoid } from 'nanoid'
import { Url } from '../schemas/url.schema';
import { User } from '../schemas/user.schema';
import { CreateUrlDto } from './dto/create-url.dto';
import { UpdateUrlDto } from './dto/update-url.dto';
import * as crypto from 'crypto';
import * as geoip from 'geoip-lite';
import { UAParser } from 'ua-parser-js';
import axios from 'axios';
import { RabbitMQPublisherService} from '../rabbitMQ/rabbitmq-publisher.service'

@Injectable()
export class UrlService {
  private readonly reservedAliases = [
    'admin', 'api', 'auth', 'login', 'signup', 'logout', 'verify', 'dashboard', 'settings', 'health', 'metrics',
  ];

  constructor(
    @InjectModel(Url.name) private readonly urlModel: Model<Url>,
    @InjectModel(User.name) private readonly userModel: Model<User>,
    private readonly publisher: RabbitMQPublisherService,
  ) {}

  private generateShortCode(): string {
    return crypto.randomBytes(4).toString('base64url').substring(0, 6);
  }

  // check if shortcode is available 
  async checkAliasAvailability(alias: string) {
    const sanitizedAlias = alias.toLowerCase().trim();

    if (this.reservedAliases.includes(sanitizedAlias)) {
      throw new BadRequestException('This alias is reserved and cannot be used.');
    }

    const isValidFormat = /^[a-zA-Z0-9-_]{3,30}$/.test(sanitizedAlias);
    if (!isValidFormat) {
      throw new BadRequestException('Invalid format. Use 3-30 characters (letters, numbers, hyphens, underscores).');
    }

    const existing = await this.urlModel.findOne({ shortCode: sanitizedAlias });
    
    return {
      available: !existing,
      message: existing ? 'Alias is already taken' : 'Alias is available',
    };
  }

  // create a short url
  async createUrl(userId: string, dto: CreateUrlDto) {
 
    try {
    let shortCode: string;

    if (dto.customAlias) {
      const sanitizedAlias = dto.customAlias.trim();

      if (this.reservedAliases.includes(sanitizedAlias.toLowerCase())) {
        throw new BadRequestException(
          `The alias "${sanitizedAlias}" is reserved and cannot be used.`,
        );
      }

      const existing = await this.urlModel.findOne({ shortCode: sanitizedAlias });
      if (existing) {
        throw new ConflictException('Custom code is already taken.');
      }

      shortCode = sanitizedAlias;
    } else {
      shortCode = this.generateShortCode();
      const urlExist = await this.urlModel.findOne({ shortCode });

      if (urlExist) {
        throw new ConflictException('Generated short code collision. Please retry.');
      }
    }

    

    let calculatedExpiresAt: Date | undefined;

if (dto.expiresAt) {
  calculatedExpiresAt = new Date(dto.expiresAt);
  if (Number.isNaN(calculatedExpiresAt.getTime()) || calculatedExpiresAt <= new Date()) {
    throw new BadRequestException('Expiration date must be in the future.');
  }
}

const newUrl = await this.urlModel.create({
  originalUrl: dto.originalUrl,
  shortCode,
  userId,
  isActive: true,
  ...(calculatedExpiresAt && { expiresAt: calculatedExpiresAt }),
});


    const user = await this.userModel.findById(userId);
    const email = user?.email;

    const creationPayload = {
      eventId: `evt_${nanoid(7)}`,
      eventType: 'New Url Created',
      data: {
        urlId: newUrl._id,
        shortCode: newUrl.shortCode,
        originalUrl: newUrl.originalUrl,
        userId,
        email,
        expiresAt: newUrl.expiresAt ?? null,
        createdAt: newUrl.createdAt,
      },
    };

    this.publisher.publish('url.created', creationPayload);

    return { success: true, data: newUrl };
  } catch (error: any) {
    if (error instanceof HttpException) {
      throw error;
    }
    throw new HttpException(
      error.message || 'Failed to create short URL',
      error.status || HttpStatus.BAD_REQUEST,
    );
  }
}

  async getOriginalUrl(shortCode: string, req: any) {
    
    console.log("shortCode from service", shortCode)
    
    const urlRecord = await this.urlModel.findOne({ shortCode, isActive: true });
    
    if (!urlRecord) {
      throw new NotFoundException('Short URL not found or inactive');
    }

    // Check if the URL has expired
    if (urlRecord.expiresAt && new Date() > new Date(urlRecord.expiresAt)) {
      // Automatically set to inactive if expired
      urlRecord.isActive = false;
      await urlRecord.save();
      throw new GoneException('This short URL has expired and is no longer available.');
    }

    urlRecord.clicks += 1;
    await urlRecord.save();

    const userId = urlRecord.userId

    const rawIp = 
      req?.headers['x-forwarded-for'] || 
      req?.socket?.remoteAddress || 
      req?.ip || '';

    let ipAddress = Array.isArray(rawIp) ? rawIp[0] : rawIp.split(',')[0].trim();
    if (ipAddress.startsWith('::ffff:')) {
      ipAddress = ipAddress.substring(7);
    }

    const userAgentString = req?.headers['user-agent'] || '';
    const referer = req?.headers['referer'] || req?.headers['referrer'] || 'direct';
    const clickedAt = new Date();

    const geo = geoip.lookup(ipAddress);
    const country = geo ? geo.country : 'Unknown';
    const state = geo ? geo.region : 'Unknown';
    const city = geo ? geo.city : 'Unknown';

    const parser = new UAParser(userAgentString);
    const uaResult = parser.getResult();

    const browser = uaResult.browser.name ? `${uaResult.browser.name} ${uaResult.browser.version || ''}`.trim() : 'Unknown';
    const operatingSystem = uaResult.os.name ? `${uaResult.os.name} ${uaResult.os.version || ''}`.trim() : 'Unknown';
    const deviceType = uaResult.device.type ? uaResult.device.type : 'desktop';


    const user = await this.userModel.findById(userId)

    const email = user?.email
    
    const clickPayload = {
      eventId: `evt_${nanoid(7)}`,
      eventType: "Url Clicked",
      data: {
        urlId: urlRecord._id,
        email,
        shortCode: urlRecord.shortCode,
        originalUrl: urlRecord.originalUrl,
        userId: urlRecord.userId,
        totalClicks: urlRecord.clicks,
        metadata: {
          ipAddress,
          country,
          state,
          city,
          browser,
          operatingSystem,
          deviceType,
          userAgent: userAgentString,
          referer,
          clickedAt,
        },
      },
    };

   // this.publisher.publish('url.clicked', clickPayload);
    console.log("originalUrl", urlRecord.originalUrl)
    console.log("shortcode", urlRecord.shortCode)

    return { originalUrl: urlRecord.originalUrl, clickInfo: clickPayload } 
  }

  async updateUrl(userId: string, urlId: string, dto: UpdateUrlDto) {
    const urlRecord = await this.urlModel.findOne({ _id: urlId, userId });

    if (!urlRecord) {
      throw new NotFoundException('URL not found or unauthorized');
    }

    if (dto.originalUrl) {
      urlRecord.originalUrl = dto.originalUrl;
    }

    await urlRecord.save();

    const user = await this.userModel.findById(userId)

    const email = user?.email

   /** this.publisher.publish('url.updated', {
      eventId: `evt_${nanoid(7)}`,
      eventType: "Url Updated",
      data: {
        urlId: urlRecord._id,
        shortCode: urlRecord.shortCode,
        originalUrl: urlRecord.originalUrl,
        userId,
        email,
      },
    });
    **/

    return { success: true, message: 'URL updated successfully', data: urlRecord };
  }

  async checkUrl(url: string) {
    
  try {
    const response = await axios.get(url, {
      timeout: 5000,
      maxRedirects: 5,
      validateStatus: () => true,
    });

    switch (response.status) {
      case 200:
        return {
          exists: true,
          statusCode: 200,
          message: 'URL is available',
        };

      case 301:
      case 302:
      case 307:
      case 308:
        return {
          exists: true,
          statusCode: response.status,
          message: 'URL is available but redirects',
        };

      case 401:
        return {
          exists: true,
          statusCode: 401,
          message: 'URL exists but requires authentication',
        };

      case 403:
        return {
          exists: true,
          statusCode: 403,
          message: 'URL exists but access is forbidden',
        };

      case 404:
        return {
          exists: false,
          statusCode: 404,
          message: 'URL does not exist',
        };

      case 500:
      case 502:
      case 503:
      case 504:
        return {
          exists: false,
          statusCode: response.status,
          message: 'The website is currently unavailable',
        };

      default:
        return {
          exists: false,
          statusCode: response.status,
          message: `Unexpected HTTP status: ${response.status}`,
        };
    }
  } catch (error) {
    return {
      exists: false,
      statusCode: null,
      message: 'Could not reach the URL',
    };
  }
    
  }

  async getUserUrls(id: string ){

    try {
      const urls = await this.urlModel.findOne({ userId: id }).lean()

      const urlData = JSON.parse(JSON.stringify(urls))
      if(!urlData || urlData.length === 0){
        return ({ message: "no urls found "})
      }

      return urlData
    } catch (error: any) {
      return error.message
    }
  }
}
