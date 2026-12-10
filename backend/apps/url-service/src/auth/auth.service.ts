import { Injectable, ConflictException, BadRequestException, HttpStatus, HttpException } from '@nestjs/common';
import bcrypt from 'bcryptjs'
import { nanoid } from 'nanoid'
import { User } from '../schemas/user.schema'
import { SignupDto } from '../dto/signup.dto'
import { LoginDto } from '../dto/login.dto'
import { InjectModel } from '@nestjs/mongoose';
import { randomUUID } from 'crypto'
import { JwtService } from '@nestjs/jwt'
import { TokenService } from './token.service'
import { Model } from 'mongoose';
import { RabbitMQPublisherService} from '../rabbitMQ/rabbitmq-publisher.service'
import { OAuth2Client } from 'google-auth-library';


@Injectable()
export class AuthService {

  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private publisher: RabbitMQPublisherService,
    private readonly jwt: JwtService,
    private tokenService: TokenService,
  ) {}

  async signupUser(dto: SignupDto){
    //find if user exists

    try {
      const userExist = await this.userModel.findOne({email: dto.email})

      if(userExist){
        throw new ConflictException("Email already exist")
    }

      const token = Math.floor(100000 + Math.random() * 900000).toString()
      
      const salt = await bcrypt.genSalt(10)
      const hashedPassword = await bcrypt.hash(dto.password, salt)

      const user = await this.userModel.create({
        username: dto.username,
        email: dto.email,
        password: hashedPassword,
        verificationToken: token,
        verificationTokenExpiresAt: new Date(Date.now() + 20  * 60 * 1000)  //20 mins

        
      })

      //await sendVerificationEmail(user)
      const payload ={
        username: user.username,
        email: user.email,
        token: user.verificationToken,
        userId: user._id,
        eventType: "Verification Email",
        eventId: `evt_${nanoid(7)}`
      }
      await this.publisher.publish("user.created", payload)

      return {success: true, message: "user account created successfully"}
      
    } catch (error: any) {
      console.log(error)
      throw new HttpException(error.message, 400)
    }

    
    
  }

  async verifyEmail(code: string) {
  const normalizedCode = code?.trim();
  if (!normalizedCode) {
    throw new HttpException("Invalid or Expired verification code", HttpStatus.BAD_REQUEST);
  }

  try {
    console.log("normalizedCode", normalizedCode)
    // Check your schema field name: use `emailVerified` or `isVerified` consistently
    const user = await this.userModel.findOne({
      emailVerified: false,
      verificationToken: normalizedCode,
    });

    if (!user) {
      throw new HttpException("Invalid user", HttpStatus.BAD_REQUEST);
    }

    if (user.verificationTokenExpiresAt && user.verificationTokenExpiresAt <= new Date()) {
      throw new HttpException("Invalid or Expired verification code", HttpStatus.BAD_REQUEST);
    }

    user.emailVerified = true;
    user.verificationToken = "";
    user.verificationTokenExpiresAt = new Date();
    user.lastLogin = new Date();

    await user.save();

    const payload = {
      email: user.email,
      username: user.username,
      userId: user._id,
      eventType: "User Verified Success",
      eventId: `evt_${nanoid(7)}`,
    };

    this.publisher.publish("user.verified", payload);

    const { accessToken, refreshToken } = await this.tokenService.generateTokens(String(user._id), user.email, user.tokenVersion)

    return { accessToken, refreshToken, user };
  } catch (error: any) {
    if (error instanceof HttpException) {
      throw error;
    }
    console.log("error verifying email", error.message);
    throw new HttpException("Failed to verify email", HttpStatus.INTERNAL_SERVER_ERROR);
  }
}

  async login(dto: LoginDto){

    try {

      const user = await this.userModel.findOne({ email: dto.email })

    
    if(!user){
        throw new HttpException("User not found", HttpStatus.BAD_REQUEST)
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password!)

    if(!isPasswordValid){
      throw new HttpException("Invalid credentials", HttpStatus.BAD_REQUEST)
    }
    if(!user.emailVerified){
      throw new HttpException("Email Not Verified", 400)
      
    }

      user.lastLogin = new Date(Date.now())

      await user.save()
      
      const { accessToken, refreshToken } = await this.tokenService.generateTokens(String(user._id), user.email, user.tokenVersion)

      
      return ({ accessToken, refreshToken, user })

      
    } catch (error: any) {

      console.log("error logining user", error.message)
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR)
    
    }
    



    
    
  }

  

  async sendVerificationEmail(email: string){

    try {

      const user = await this.userModel.findOne({ email })

    
    if(!user){
        throw new HttpException("Email not found", HttpStatus.BAD_REQUEST)
    }

      const token = Math.floor(100000 + Math.random() * 900000).toString()

      const expires = Date.now() + 20  * 60 * 1000  //20 mins

      console.log("expires", expires)
      
      user.verificationToken = token
      user.verificationTokenExpiresAt = new Date(expires)

      console.log("user.verificationTokenExpiresAt", user.verificationTokenExpiresAt.toLocaleTimeString())
      await user.save()
      
      //await sendVerificationEmail(user)
      const payload ={
        username: user.username,
        email: user.email,
        token: user.verificationToken,
        userId: user._id,
        eventType: "Verification Email",
        eventId: `evt_${nanoid(7)}`
      }
      await this.publisher.publish("email.verification.requested", payload)

      return {success: true, message: "email verification event sent to notification queue"}
      

      
    } catch (error: any) {
      console.log(error.message, "error sending verification email")
      throw new HttpException(error.message, 500)
    
    }
  }

  



  
  
}
