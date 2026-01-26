/**
 * Product Entity
 * Core domain model representing a product in the inventory
 */
export interface Product {
  id: string;
  name: string;
  image: string;
  imagePublicId: string;
  price: number;
  hasStock: boolean;
  stockQuantity: number;
  createdAt: Date;
}

/**
 * New Product data (without auto-generated fields)
 */
export type NewProduct = Omit<Product, 'id' | 'image' | 'imagePublicId' | 'createdAt'>;

/**
 * Product for creation with image data
 */
export interface ProductWithImage extends NewProduct {
  imageUrl: string;
  imagePublicId: string;
}
