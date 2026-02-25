import { Request, Response } from 'express';
import Product from '../models/Product'; // Double check if your file is Product.ts or Products.ts

// 1. Fetch all products
export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const keyword = req.query.keyword
      ? {
        title: {
          $regex: req.query.keyword as string,
          $options: 'i', // Case-insensitive search
        },
      }
      : {};

    const products = await Product.find({ ...keyword });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// 2. Get a single product by ID
export const getProductById = async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// 3. Get all unique categories
export const getCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await Product.distinct('category');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching categories' });
  }
};

// 3b. Get categories with thumbnail image and product count
export const getCategoriesWithThumbnails = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          thumbnail: { $first: '$thumbnail' },
          productCount: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          name: '$_id',
          thumbnail: 1,
          productCount: 1,
        },
      },
      { $sort: { name: 1 } },
    ]);
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching categories with thumbnails' });
  }
};

// 4. Get products by category
export const getProductsByCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const products = await Product.find({ category: req.params.categoryName });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching products by category' });
  }
};