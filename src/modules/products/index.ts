// Domain
export type { Product, NewProduct, ProductWithImage } from './domain';
export type { ProductRepository } from './domain';
export type { ImageService, ImageUploadResult } from './domain';

// Application
export { CreateProductUseCase, DeleteProductUseCase, SearchProductsUseCase } from './application';

// Infrastructure
export { FirebaseProductRepository, CloudinaryImageService } from './infrastructure';

// Presentation
export {
  ProductProvider,
  useProducts,
  ProductCard,
  SearchBar,
  StockBadge,
  ProductList,
  ProductForm,
  ProductDetail,
} from './presentation';
export type { ProductContextValue } from './presentation';
