
import { Injectable, ConflictException, NotFoundException, BadRequestException, HttpException, HttpStatus} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { nanoid } from 'nanoid';
import { Url } from './schemas/url.schema';
import axios from 'axios';
import { CreateUrlDto } from './dto/create-url.dto';
import { RabbitMQPublisherService } from './events/rabbitmq-publisher.service'

@Injectable()
export class AppService {
  constructor(
    @InjectModel(Url.name) private urlModel: Model<Url>,
    private publisher: RabbitMQPublisherService,
  ) {}

  
  
	
}