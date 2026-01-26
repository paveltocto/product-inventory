import { createContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import type { Product, NewProduct } from '../../domain';
import {
  CreateProductUseCase,
  DeleteProductUseCase,
  SearchProductsUseCase,
  UpdateProductUseCase,
} from '../../application';
import {
  FirebaseProductRepository,
  CloudinaryImageService,
} from '../../infrastructure';

// Initialize infrastructure
const productRepository = new FirebaseProductRepository();
const imageService = new CloudinaryImageService();

// Initialize use cases
const createProductUseCase = new CreateProductUseCase(productRepository, imageService);
const deleteProductUseCase = new DeleteProductUseCase(productRepository, imageService);
const searchProductsUseCase = new SearchProductsUseCase();
const updateProductUseCase = new UpdateProductUseCase(productRepository, imageService);

export interface ProductContextValue {
  products: Product[];
  filteredProducts: Product[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  addProduct: (data: NewProduct, imageFile: File) => Promise<Product>;
  updateProduct: (
    id: string,
    data: NewProduct,
    imageFile: File | null,
    currentImageUrl: string,
    currentImagePublicId: string
  ) => Promise<Product>;
  deleteProduct: (id: string, imagePublicId?: string) => Promise<void>;
  getProduct: (id: string) => Product | undefined;
  loading: boolean;
  isSearching: boolean;
}

export const ProductContext = createContext<ProductContextValue | null>(null);

interface ProductProviderProps {
  children: ReactNode;
}

export function ProductProvider({ children }: ProductProviderProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Subscribe to real-time product updates
  useEffect(() => {
    const unsubscribe = productRepository.subscribe(
      (productsData) => {
        setProducts(productsData);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching products:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Search products with debounce
  const searchProducts = useCallback(
    (term: string) => {
      if (!term.trim()) {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      const results = searchProductsUseCase.execute(products, term);
      setSearchResults(results);
      setIsSearching(false);
    },
    [products]
  );

  // Search effect with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      searchProducts(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, searchProducts]);

  // Add product using use case
  const addProduct = useCallback(
    async (data: NewProduct, imageFile: File): Promise<Product> => {
      return createProductUseCase.execute(data, imageFile);
    },
    []
  );

  // Update product using use case
  const updateProduct = useCallback(
    async (
      id: string,
      data: NewProduct,
      imageFile: File | null,
      currentImageUrl: string,
      currentImagePublicId: string
    ): Promise<Product> => {
      return updateProductUseCase.execute(id, data, imageFile, currentImageUrl, currentImagePublicId);
    },
    []
  );

  // Delete product using use case
  const deleteProduct = useCallback(
    async (id: string, imagePublicId?: string): Promise<void> => {
      return deleteProductUseCase.execute(id, imagePublicId);
    },
    []
  );

  // Get product by ID
  const getProduct = useCallback(
    (id: string): Product | undefined => {
      return products.find((p) => p.id === id);
    },
    [products]
  );

  // Filtered products (search or all)
  const filteredProducts = searchTerm ? searchResults : products;

  const value = useMemo<ProductContextValue>(
    () => ({
      products,
      filteredProducts,
      searchTerm,
      setSearchTerm,
      addProduct,
      updateProduct,
      deleteProduct,
      getProduct,
      loading,
      isSearching,
    }),
    [
      products,
      filteredProducts,
      searchTerm,
      addProduct,
      updateProduct,
      deleteProduct,
      getProduct,
      loading,
      isSearching,
    ]
  );

  return (
    <ProductContext.Provider value={value}>{children}</ProductContext.Provider>
  );
}
