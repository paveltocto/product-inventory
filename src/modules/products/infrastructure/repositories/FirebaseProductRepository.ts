import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  getDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../../../../shared/infrastructure/firebase';
import type { Product, ProductWithImage, ProductRepository } from '../../domain';

const COLLECTION_NAME = 'products';

/**
 * Firebase Product Repository (Adapter)
 * Implements ProductRepository interface using Firebase Firestore
 */
export class FirebaseProductRepository implements ProductRepository {
  /**
   * Subscribe to real-time product updates
   */
  subscribe(
    onData: (products: Product[]) => void,
    onError: (error: Error) => void
  ): () => void {
    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const products = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        })) as Product[];
        onData(products);
      },
      (error) => {
        onError(error);
      }
    );

    return unsubscribe;
  }

  /**
   * Get a product by ID
   */
  async getById(id: string): Promise<Product | null> {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    return {
      id: docSnap.id,
      ...docSnap.data(),
    } as Product;
  }

  /**
   * Create a new product
   */
  async create(product: ProductWithImage): Promise<Product> {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      name: product.name,
      nameLower: product.name.toLowerCase(),
      image: product.imageUrl,
      imagePublicId: product.imagePublicId,
      price: product.price,
      hasStock: product.hasStock,
      stockQuantity: product.stockQuantity,
      createdAt: new Date(),
    });

    return {
      id: docRef.id,
      name: product.name,
      image: product.imageUrl,
      imagePublicId: product.imagePublicId,
      price: product.price,
      hasStock: product.hasStock,
      stockQuantity: product.stockQuantity,
      createdAt: new Date(),
    };
  }

  /**
   * Delete a product by ID
   */
  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  }

  /**
   * Update an existing product
   */
  async update(id: string, product: ProductWithImage): Promise<Product> {
    const docRef = doc(db, COLLECTION_NAME, id);

    await updateDoc(docRef, {
      name: product.name,
      nameLower: product.name.toLowerCase(),
      image: product.imageUrl,
      imagePublicId: product.imagePublicId,
      price: product.price,
      hasStock: product.hasStock,
      stockQuantity: product.stockQuantity,
    });

    return {
      id,
      name: product.name,
      image: product.imageUrl,
      imagePublicId: product.imagePublicId,
      price: product.price,
      hasStock: product.hasStock,
      stockQuantity: product.stockQuantity,
      createdAt: new Date(),
    };
  }
}
