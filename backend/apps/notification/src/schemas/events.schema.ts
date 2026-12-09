
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type EventsDocument = HydratedDocument<Events>;

@Schema({ timestamps: true })
export class Events {
  
  @Prop({ required: true })
  eventId!: string;

  @Prop({ required: true })
  eventType!: string;

  @Prop({})
  status!: 'processed';

  @Prop({ required: true })
  userId!: string

  @Prop()
  processedAt?: Date;

  
}


export const EventsSchema = SchemaFactory.createForClass(Events);


EventsSchema.index(
  { eventId: 1 },
  { unique: true },
);