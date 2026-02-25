export type Product = {
    _id?: string;       // MongoDB ObjectId (primary)
    id?: number;        // Fallback for external APIs
    title: string;
    description: string;
    category: string;
    price: number;
    discountPercentage: number;
    rating: number;
    stock: number;
    brand?: string;
    thumbnail: string;
    images: string[];
};
