import mongoose, { Document, Schema } from 'mongoose';

export interface ISubCategory extends Document {
  title: string;
  parentCategoryId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const subCategorySchema = new Schema<ISubCategory>(
  {
    title: { type: String, required: true, trim: true },
    parentCategoryId: { type: Schema.Types.ObjectId, ref: 'Category' },
  },
  { timestamps: true }
);

export const SubCategory = mongoose.model<ISubCategory>('SubCategory', subCategorySchema);