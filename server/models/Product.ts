import mongoose, { Schema, Document } from 'mongoose';

// 1. The TypeScript Interface (for your code editor)
export interface IProduct extends Document {
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand?: string; // The '?' means brand is optional
  category: string;
  thumbnail: string;
  images: string[];
}

// 2. The Mongoose Schema (for the database rules)
const productSchema: Schema = new Schema(
  {
    title: { 
      type: String, 
      required: true, 
      trim: true // Automatically removes extra spaces at the start/end
    },
    description: { 
      type: String, 
      required: true 
    },
    price: { 
      type: Number, 
      required: true, 
      default: 0 
    },
    discountPercentage: { 
      type: Number, 
      default: 0 
    },
    rating: { 
      type: Number, 
      default: 0 
    },
    stock: { 
      type: Number, 
      required: true, 
      default: 0 // If no stock is provided, it defaults to out-of-stock
    },
    brand: { 
      type: String 
    },
    category: { 
      type: String, 
      required: true 
    },
    thumbnail: { 
      type: String, 
      required: true 
    },
    images: [
      { 
        type: String // An array of strings for multiple image URLs
      }
    ],
  },
  {
    timestamps: true, // Automatically adds 'createdAt' and 'updatedAt' dates
  }
);

// 3. Create and export the Model
const Product = mongoose.model<IProduct>('Product', productSchema);

export default Product;