// Product types
export interface Product {
  id: string;
  name: string;
  nameLower: string;
  image: string;
  imagePublicId: string;
  price: number;
  hasStock: boolean;
  stockQuantity: number;
  createdAt: Date;
}

export type NewProductData = Omit<Product, 'id' | 'nameLower' | 'image' | 'imagePublicId' | 'createdAt'>;

// Form types
export interface ProductFormData {
  name: string;
  price: string;
  hasStock: boolean;
  stockQuantity: string;
}

export interface FormErrors {
  name?: string;
  image?: string;
  price?: string;
  stockQuantity?: string;
  submit?: string;
}

// Cloudinary types
export interface ImageUploadResult {
  url: string;
  publicId: string;
}

export interface CloudinaryResponse {
  secure_url: string;
  public_id: string;
  error?: {
    message: string;
  };
}

// Context types
export interface ProductContextValue {
  products: Product[];
  filteredProducts: Product[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  addProduct: (data: NewProductData, imageFile: File) => Promise<Product>;
  deleteProduct: (id: string, imagePublicId?: string) => Promise<void>;
  getProduct: (id: string) => Product | undefined;
  uploadProductImage: (file: File) => Promise<ImageUploadResult>;
  loading: boolean;
  isSearching: boolean;
}

// Component props types
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  children: React.ReactNode;
}

export interface StockBadgeProps {
  hasStock: boolean;
  quantity?: number;
}

export interface ProductCardProps {
  product: Product;
}
