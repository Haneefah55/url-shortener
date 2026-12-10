
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Url extends Document {

	
  @Prop({ required: true, unique: true })
  shortCode!: string;

  @Prop({ required: true })
  originalUrl!: string;

  @Prop({ default: true })
  isActive!: boolean
  
  @Prop({ default: 0 })
  clicks!: number;
  

	createdAt!: Date;
  updatedAt!: Date;

	@Prop({ })
  userId!: string;

  
  @Prop({
  type: Date,
  default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
})
expiresAt?: Date;

}

export const UrlSchema = SchemaFactory.createForClass(Url);