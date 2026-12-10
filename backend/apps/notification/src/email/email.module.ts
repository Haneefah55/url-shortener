import { Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { EmailController } from './email.controller';
import { MongooseModule } from '@nestjs/mongoose'
import { RabbitMQPublisherService} from '../rabbitMQ/rabbitmq-publisher.service'
import { Email, EmailSchema } from '../schemas/email.schema'
import { Events, EventsSchema } from '../schemas/events.schema'

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Email.name, schema: EmailSchema }]),
    MongooseModule.forFeature([{ name: Events.name, schema: EventsSchema }]),
  ],
  controllers: [EmailController],
  providers: [EmailService, RabbitMQPublisherService ],
})
export class EmailModule {}
