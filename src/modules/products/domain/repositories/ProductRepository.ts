import type { Product, ProductWithImage } from '../entities/Product';

/**
 * Product Repository Interface (Port)
 * Defines the contract for product persistence operations
 */
export interface ProductRepository {
  /**
   * Subscribe to real-time product updates
   * @param onData Callback when products are updated
   * @param onError Callback when an error occurs
   * @returns Unsubscribe function
   */
  subscribe(
    onData: (products: Product[]) => void,
    onError: (error: Error) => void
  ): () => void;

  /**
   * Get a product by ID
   * @param id Product ID
   * @returns Product or null if not found
   */
  getById(id: string): Promise<Product | null>;

  /**
   * Create a new product
   * @param product Product data with image information
   * @returns Created product with generated ID
   */
  create(product: ProductWithImage): Promise<Product>;

  /**
   * Delete a product by ID
   * @param id Product ID to delete
   */
  delete(id: string): Promise<void>;

  /**
   * Update an existing product
   * @param id Product ID to update
   * @param product Updated product data with image information
   * @returns Updated product
   */
  update(id: string, product: ProductWithImage): Promise<Product>;
}
