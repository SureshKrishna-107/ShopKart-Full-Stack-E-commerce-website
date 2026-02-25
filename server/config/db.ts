import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  try {
    // We tell TypeScript that process.env.MONGO_URI will definitely be a string
    const conn = await mongoose.connect(process.env.MONGO_URI as string);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error: ${error.message}`);
    }
    process.exit(1); 
  }
};

// This is the crucial part that fixes the red line in app.ts!
export default connectDB;