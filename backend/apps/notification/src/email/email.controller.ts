import { Controller, Logger } from '@nestjs/common';
import { EmailService } from './email.service';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices'
import type { UserCreatedEvent, UrlCreatedEvent, UrlClickedEvent, UserVerified} from '../lib/interfaces/emailevent.interface'


@Controller('')
export class EmailController {
  constructor(
    private readonly emailService: EmailService,
    
  ) {}
  
  @EventPattern('user.created')
  async handleVerificationEmail(@Payload() data: UserCreatedEvent, @Ctx() context: RmqContext) {
    const channel = context.getChannelRef();
    const message = context.getMessage();
    try {
      console.log("data", data)
      console.log("message recieved successfully")
      const result = await this.emailService.verifyEmail(data)
      if (result?.error){
        console.log('Failed to send verification email', result.error)
        channel.ack(message)
      }
      
      channel.ack(message);
      console.log(' verification email sent')
    } catch (err) {
      console.log('Failed to send verification email', err);
      channel.ack(message);
    }
  }

  @EventPattern('email.verification.requested')
  async handleEmailVerificationReq(@Payload() data: UserCreatedEvent, @Ctx() context: RmqContext) {
    const channel = context.getChannelRef();
    const message = context.getMessage();
    try {
      console.log("data", data)
      console.log("message recieved successfully")
      const result = await this.emailService.verifyEmail(data)
      if (result?.error){
        console.log('Failed to send verification email', result.error)
        channel.ack(message)
      }
      
      channel.ack(message);
      console.log(' verification email sent')
    } catch (err) {
      console.log('Failed to send verification email', err);
      channel.ack(message); 
    }
  }

   @EventPattern('email.sent')
  async handleEmailSent(@Payload() data: unknown, @Ctx() context: RmqContext) {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      console.log(`Handling email.sent: ${JSON.stringify(data)}`);
      // Process notification logic here...

      channel.ack(originalMsg);
    } catch (err) {
      console.error('Failed to process email.sent', err);
      // nack without requeue triggers DLX (retry.10s) if configured on the queue
      channel.ack(originalMsg, false, false);
    }
  }


  @EventPattern('user.verified')
  async handleUserVerified(@Payload() data: UserVerified, @Ctx() context: RmqContext) {
    const channel = context.getChannelRef();
   const originalMsg = context.getMessage();

    try {
      console.log(`Handling email.verified: ${JSON.stringify(data)}`);
      // Process notification logic here...
      const email = data.email
      const result = await this.emailService.handleUserVerified(email)

      channel.ack(originalMsg);
    } catch (err) {
      console.error('Failed to process email.sent', err);
      // nack without requeue triggers DLX (retry.10s) if configured on the queue
      channel.nack(originalMsg, false, false);
    }
  }
  @EventPattern('email.failed')
  async handleEmailFailed(@Payload() data: unknown, @Ctx() context: RmqContext) {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      console.log(`Handling email.sent: ${JSON.stringify(data)}`);
    

      channel.ack(originalMsg);
    } catch (err) {
      console.error('Failed to process email.sent', err);
      
      channel.ack(originalMsg);
    }
  }

  @EventPattern('url.created')
  async handleUrlCreated(
    @Payload() data: UrlCreatedEvent,
    @Ctx() context: RmqContext
  ){
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      console.log(`Handling email.sent: ${JSON.stringify(data)}`);

      return this.emailService.sendUrlCreatedEmail(data)
      
      channel.ack(originalMsg);
    } catch (err) {
      console.error('Failed to process email.sent', err);
      
      channel.nack(originalMsg, false, false);
    }
  }
}

