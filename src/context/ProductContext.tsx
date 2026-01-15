import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../utils/firebase';
import { uploadImage, deleteImage } from '../utils/cloudinary';
import type { Product, NewProductData, ProductContextValue, ImageUploadResult } from '../types';

const ProductContext = createContext<ProductContextValue | null>(null);
const COLLECTION_NAME = 'products';

interface ProductProviderProps {
  children: ReactNode;
}

export function ProductProvider({ children }: ProductProviderProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Listen to Firestore changes in real time
  useEffect(() => {
    const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const productsData = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        })) as Product[];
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

  // Search products in Firestore
  const searchProducts = useCallback((term: string) => {
    if (!term.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);

    // Firebase doesn't support partial text search natively,
    // so we filter on the client for simple searches
    // For production, consider using Algolia or Elasticsearch
    const termLower = term.toLowerCase();
    const filtered = products.filter(p =>
      p.name.toLowerCase().includes(termLower)
    );

    setSearchResults(filtered);
    setIsSearching(false);
  }, [products]);

  // Search effect with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      searchProducts(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, searchProducts]);

  // Upload image to Cloudinary
  const uploadProductImage = async (file: File): Promise<ImageUploadResult> => {
    const result = await uploadImage(file);
    return { url: result.url, publicId: result.publicId };
  };

  // Delete image from Cloudinary
  const deleteProductImage = async (publicId: string): Promise<void> => {
    if (!publicId) return;
    try {
      await deleteImage(publicId);
    } catch (error) {
      console.error('Error deleting image:', error);
    }
  };

  // Add product
  const addProduct = async (productData: NewProductData, imageFile: File): Promise<Product> => {
    try {
      let imageData: ImageUploadResult = { url: '', publicId: '' };

      if (imageFile) {
        imageData = await uploadProductImage(imageFile);
      }

      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        name: productData.name,
        nameLower: productData.name.toLowerCase(), // For searches
        image: imageData.url,
        imagePublicId: imageData.publicId,
        price: productData.price,
        hasStock: productData.hasStock,
        stockQuantity: productData.stockQuantity,
        createdAt: new Date()
      });

      return {
        id: docRef.id,
        name: productData.name,
        nameLower: productData.name.toLowerCase(),
        image: imageData.url,
        imagePublicId: imageData.publicId,
        price: productData.price,
        hasStock: productData.hasStock,
        stockQuantity: productData.stockQuantity,
        createdAt: new Date()
      };
    } catch (error) {
      console.error('Error adding product:', error);
      throw error;
    }
  };

  // Delete product
  const deleteProduct = async (id: string, imagePublicId?: string): Promise<void> => {
    try {
      // Delete image from Cloudinary if exists
      if (imagePublicId) {
        await deleteProductImage(imagePublicId);
      }
      // Delete document from Firestore
      await deleteDoc(doc(db, COLLECTION_NAME, id));
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  };

  // Get product by ID
  const getProduct = (id: string): Product | undefined => {
    return products.find(p => p.id === id);
  };

  // Filtered products (search or all)
  const filteredProducts = searchTerm ? searchResults : products;

  const value: ProductContextValue = {
    products,
    filteredProducts,
    searchTerm,
    setSearchTerm,
    addProduct,
    deleteProduct,
    getProduct,
    uploadProductImage,
    loading,
    isSearching
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProducts(): ProductContextValue {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
}
