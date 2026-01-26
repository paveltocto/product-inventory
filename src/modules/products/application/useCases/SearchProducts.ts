import type { Product } from '../../domain';

/**
 * Search Products Use Case
 * Handles the business logic for searching products
 */
export class SearchProductsUseCase {
  /**
   * Execute the use case
   * @param products List of products to search in
   * @param term Search term
   * @returns Filtered products matching the search term
   */
  execute(products: Product[], term: string): Product[] {
    if (!term.trim()) {
      return products;
    }

    const termLower = term.toLowerCase();
    return products.filter(product =>
      product.name.toLowerCase().includes(termLower)
    );
  }
}
