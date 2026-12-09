import { Injectable } from '@nestjs/common';
import { sendVerificationEmail } from '../lib/email/email'
import { UserCreatedEvent } from '../lib/interfaces/emailevent.interface'
import { RabbitMQPublisherService } from '../events/rabbitmq-publisher.service'
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Email, EmailStatus } from '../schemas/email.schema'
import { Events } from '../schemas/events.schema'

@Injectable()
export class EmailService {
  constructor(
    @InjectModel(Email.name) private emailModel: Model<Email>,
    @InjectModel(Events.name) private eventsModel: Model<Events>,
    private publisher: RabbitMQPublisherService
  ){}

  async verifyEmail(data: UserCreatedEvent){
    try {
      const email = data.email
      const token = data.token
      const userId = data.userId
      const eventId = data.eventId
      const eventType = data.eventType
      

      const eventsProcessed = await this.eventsModel.findOne({ eventId })

      if(eventsProcessed){
      return 
      }

      const emailProcessed = await this.emailModel.findOne({ email, status: EmailStatus.Sent })

      if(emailProcessed){
        return
      }
      const newEvent = await this.eventsModel.create({
        eventId,
        type: "verification email",
        userId,
        eventType
        
        
      })

      const newEmail = await this.emailModel.create({
        userId,
        email,
        type: "verification email",
        
      
      })
      
      const result = await sendVerificationEmail(email, token)

      if (result.error){
        console.log("email verification failed", result)
        this.publisher.publish("email.failed", result)
        newEmail.status = EmailStatus.Failed
        await newEmail.save()
        
        return result
      }

      console.log("verification email sent")
      this.publisher.publish("email.sent", result)
      newEmail.status = EmailStatus.Sent
      
      return result

      
    } catch (error: any) {
      console.log(error)
      return error.message    }
    
  }
}
