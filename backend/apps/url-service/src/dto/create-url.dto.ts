
import { IsNotEmpty, IsUrl, IsOptional, IsString, Matches, Length, IsDateString, IsNumber, Min } from 'class-validator';

export class CreateUrlDto {
  @IsNotEmpty()
  @IsUrl({}, { message: 'Invalid URL format' })
  originalUrl!: string;

  @IsOptional()
  @IsString()
  @Length(3, 30, { message: 'Custom code must be between 3 and 30 characters long' })
  @Matches(/^[a-zA-Z0-9-_]+$/, { 
    message: 'Custom alias can only contain letters, numbers, hyphens (-), and underscores (_)' 
  })
  customAlias?: string

  
  @IsOptional()
  @IsDateString({}, { message: 'expiresAt must be a valid ISO date string' })
  expiresAt?: string;

  @IsOptional()
  @IsNumber()
  @Min(1, { message: 'expiresInDays must be at least 1 day' })
  expiresInDays?: number; 

  @IsOptional()
  @IsNumber()
  @Min(1, { message: 'expiresInHours must be at least 1 hour' })
  expiresInHours?: number;
}

