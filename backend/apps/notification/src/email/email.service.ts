import { Injectable } from '@nestjs/common';
import { sendVerificationEmail, sendUrlCreatedEmail, sendUserVerifiedEmail } from '../lib/email/email'
import { UserCreatedEvent, UrlCreatedEvent} from '../lib/interfaces/emailevent.interface'
import { RabbitMQPublisherService } from '../rabbitMQ/rabbitmq-publisher.service'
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

  async handleUserVerified(email: string){

    try {
      const result = await sendUserVerifiedEmail(email)
      console.log("user.verifed")
    } catch (error) {
      
    }
  }

  async sendUrlCreatedEmail(data: UrlCreatedEvent){

    try {

      const email = data.data.email
      const userId = data.data.userId
      const eventId = data.eventId
      const eventType = data.eventType
      const shortUrl = data.data.shortCode
      const originalUrl = data.data.originalUrl
      const createdAt = data.data.createdAt
      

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
        userId,
        eventType
        
      })

      const newEmail = await this.emailModel.create({
        userId,
        email,
        type: "url created email",
        
      
      })

      const result = await sendUrlCreatedEmail(email, 
  shortUrl, 
  originalUrl,
  createdAt)

      if (result.error){
        console.log("email failed", result)
        this.publisher.publish("email.failed", result)
        newEmail.status = EmailStatus.Failed
        await newEmail.save()
        
        return result
      }

      console.log(" email sent")
      this.publisher.publish("email.sent", result)
      newEmail.status = EmailStatus.Sent
      
      return result
      
    } catch (error: any) {
      console.log(error)
      return error.message
    }
  }
}
