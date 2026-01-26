import type { Product, NewProduct, ProductRepository, ImageService } from '../../domain';

/**
 * Update Product Use Case
 * Handles the business logic for updating an existing product
 */
export class UpdateProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly imageService: ImageService
  ) {}

  /**
   * Execute the use case
   * @param id Product ID to update
   * @param data Product data
   * @param imageFile Optional new image file to upload
   * @param currentImageUrl Current image URL (used if no new image)
   * @param currentImagePublicId Current image public ID (used if no new image)
   * @returns Updated product
   */
  async execute(
    id: string,
    data: NewProduct,
    imageFile: File | null,
    currentImageUrl: string,
    currentImagePublicId: string
  ): Promise<Product> {
    let imageUrl = currentImageUrl;
    let imagePublicId = currentImagePublicId;

    // If new image provided, upload it
    if (imageFile) {
      const imageResult = await this.imageService.upload(imageFile);
      imageUrl = imageResult.url;
      imagePublicId = imageResult.publicId;
    }

    // Update product with image data
    const product = await this.productRepository.update(id, {
      ...data,
      imageUrl,
      imagePublicId,
    });

    return product;
  }
}
