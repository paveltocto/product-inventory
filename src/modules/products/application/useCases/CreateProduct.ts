import type { Product, NewProduct, ProductRepository, ImageService } from '../../domain';

/**
 * Create Product Use Case
 * Handles the business logic for creating a new product
 */
export class CreateProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly imageService: ImageService
  ) {}

  /**
   * Execute the use case
   * @param data Product data
   * @param imageFile Image file to upload
   * @returns Created product
   */
  async execute(data: NewProduct, imageFile: File): Promise<Product> {
    // Upload image first
    const imageResult = await this.imageService.upload(imageFile);

    // Create product with image data
    const product = await this.productRepository.create({
      ...data,
      imageUrl: imageResult.url,
      imagePublicId: imageResult.publicId,
    });

    return product;
  }
}
