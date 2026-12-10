import { Module } from '@nestjs/common';
import { UrlService } from './url.service';
import { UrlController } from './url.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { RabbitMQPublisherService } from '../rabbitMQ/rabbitmq-publisher.service'
import { Url, UrlSchema } from '../schemas/url.schema';
import { User, UserSchema } from '../schemas/user.schema';
import { JwtService } from '@nestjs/jwt'
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt'
import { JwtAuthGuard } from '../guards/auth.guard'

@Module({
  imports:[
    JwtModule.register({}),
    MongooseModule.forFeature([{ name: Url.name, schema: UrlSchema }]),
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  controllers: [UrlController],
  providers: [UrlService, 
              RabbitMQPublisherService, 
              JwtService,
              {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
             
             ],
})
export class UrlModule {}
