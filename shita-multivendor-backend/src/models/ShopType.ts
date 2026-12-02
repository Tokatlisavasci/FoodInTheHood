import mongoose, { Document, Schema } from 'mongoose';

export interface IShopType extends Document {
  name: string;
  image?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const shopTypeSchema = new Schema<IShopType>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    image: String,
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

shopTypeSchema.index({ name: 1 });

export const ShopType = mongoose.model<IShopType>('ShopType', shopTypeSchema);
