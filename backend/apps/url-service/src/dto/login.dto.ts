
import { IsString, IsNotEmpty, IsEmail, MinLength } from 'class-validator';

export class LoginDto {

  
  
	@IsEmail()
  @IsNotEmpty({message: "email is required"})
	email!: string
	
 
  @IsString({message: "password must be a string"})
  @MinLength(8)
   password!: string;
}