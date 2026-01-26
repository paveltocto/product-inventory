import type { ProductRepository, ImageService } from '../../domain';

/**
 * Delete Product Use Case
 * Handles the business logic for deleting a product
 */
export class DeleteProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly imageService: ImageService
  ) {}

  /**
   * Execute the use case
   * @param id Product ID to delete
   * @param imagePublicId Optional image public ID to delete
   */
  async execute(id: string, imagePublicId?: string): Promise<void> {
    // Delete image from storage if exists
    if (imagePublicId) {
      await this.imageService.delete(imagePublicId);
    }

    // Delete product from database
    await this.productRepository.delete(id);
  }
}
