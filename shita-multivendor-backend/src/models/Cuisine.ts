import mongoose, { Document, Schema } from 'mongoose';

export interface ICuisine extends Document {
  name: string;
  description?: string;
  image?: string;
  shopType?: string;
  createdAt: Date;
  updatedAt: Date;
}

const cuisineSchema = new Schema<ICuisine>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: String,
    image: String,
    shopType: String,
  },
  { timestamps: true }
);

cuisineSchema.index({ name: 1 });

export const Cuisine = mongoose.model<ICuisine>('Cuisine', cuisineSchema);
