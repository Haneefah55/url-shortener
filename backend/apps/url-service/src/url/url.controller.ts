import { Controller, Get, Post, Patch, Body, Param, Res, Req, UseGuards } from '@nestjs/common';
import type { Response, Request } from 'express';
import { UrlService } from './url.service';
import { CreateUrlDto } from '../dto/create-url.dto';
import { UpdateUrlDto } from '../dto/update-url.dto';
import { JwtAuthGuard } from '../guards/auth.guard'; // Adjust path
import { Public } from '../decorators/public.decorator'; // Adjust path
import { CurrentUser } from '../decorators/current-user.decorator'; // Adjust path



@Controller('url')
export class UrlController {
  constructor(private readonly urlService: UrlService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async createUrl(
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateUrlDto,
  ) {
    return this.urlService.createUrl(userId, dto);
  }

  
  @UseGuards(JwtAuthGuard)
  @Get()
  async getUserUrls(@CurrentUser('userId') userId: string) {
    return this.urlService.getUserUrls(userId);
  }

  
  @Patch(':id')
  async updateUrl(
    @CurrentUser('userId') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateUrlDto,
  ) {
    return this.urlService.updateUrl(userId, id, dto);
  }

  
  @Public()
  @Get('r/:shortCode')
  async redirectToOriginalUrl(
    @Param('shortCode') shortCode: string,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    console.log("shortCode from controller", shortCode)

    
    const result = await this.urlService.getOriginalUrl(shortCode, req);
    const targetUrl = /^https?:\/\//i.test(result.originalUrl)
  ? result.originalUrl
  : `https://${result.originalUrl}`;
    return res.redirect(targetUrl);
  }

  @Public()
  @Get('check/:code')
  async checkUrl(
    @Param('code') shortCode: string,
    
  ){

    const result = await this.urlService.checkUrl(shortCode)
    return result
  }

  @Public()
  @Post("alias")
  async checkAlias(
    @Body() dto: {alias: string},
  ){

    return await this.urlService.checkAliasAvailability(dto.alias)
  }

  
}
