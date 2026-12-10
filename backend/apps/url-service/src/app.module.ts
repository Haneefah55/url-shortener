
import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt'
import { JwtAuthGuard } from './guards/auth.guard'
import { AppController } from './app.controller';
import { AppService } from './app.service';
import 'dotenv/config';
import { MongooseModule } from '@nestjs/mongoose'
import { Url, UrlSchema } from './schemas/url.schema';
import { User, UserSchema } from './schemas/user.schema';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AuthMiddleware } from './middleware/auth.middleware'
import { RabbitMQPublisherService } from './rabbitMQ/rabbitmq-publisher.service';
import { JwtService } from '@nestjs/jwt'
import { AuthModule } from './auth/auth.module';
import { UrlModule } from './url/url.module';
import { RedisModule } from './redis/redis.module'


@Module({
  imports:[
			MongooseModule.forRoot(process.env.URL_URI!, {
      connectionFactory: (connection) => {
        connection.on('connected', () => {
          console.log('✅ MongoDB connected');
        });

        connection.on('error', (error: any) => {
          console.error('❌ MongoDB connection error:', error);
        });

        connection.on('disconnected', () => {
          console.log('⚠️ MongoDB disconnected');
        });

        return connection;
      },
    }),

    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Url.name, schema: UrlSchema },
    ]),
    JwtModule.register({}),
			AuthModule,
    RedisModule,
			UrlModule],
  controllers: [AppController],
  providers: [
    AppService,
    JwtService,
    RabbitMQPublisherService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
  
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .forRoutes({ path: '/api/urls/*', method: RequestMethod.ALL });
  }
}