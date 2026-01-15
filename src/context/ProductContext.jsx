import { createContext, useContext, useState, useEffect } from 'react';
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

const ProductContext = createContext();
const COLLECTION_NAME = 'products';

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Escuchar cambios en Firestore en tiempo real
  useEffect(() => {
    const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const productsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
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

  // Buscar productos en Firestore
  const searchProducts = async (term) => {
    if (!term.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);

    // Firebase no soporta búsqueda de texto parcial nativa,
    // así que filtramos en el cliente para búsquedas simples
    // Para producción, considera usar Algolia o Elasticsearch
    const termLower = term.toLowerCase();
    const filtered = products.filter(p =>
      p.name.toLowerCase().includes(termLower)
    );

    setSearchResults(filtered);
    setIsSearching(false);
  };

  // Efecto para búsqueda con debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      searchProducts(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, products]);

  // Subir imagen a Cloudinary
  const uploadProductImage = async (file) => {
    const result = await uploadImage(file);
    return { url: result.url, publicId: result.publicId };
  };

  // Eliminar imagen de Cloudinary
  const deleteProductImage = async (publicId) => {
    if (!publicId) return;
    try {
      await deleteImage(publicId);
    } catch (error) {
      console.error('Error deleting image:', error);
    }
  };

  // Agregar producto
  const addProduct = async (productData, imageFile) => {
    try {
      let imageData = { url: productData.image || '', publicId: '' };

      if (imageFile) {
        imageData = await uploadProductImage(imageFile);
      }

      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        name: productData.name,
        nameLower: productData.name.toLowerCase(), // Para búsquedas
        image: imageData.url,
        imagePublicId: imageData.publicId,
        price: productData.price,
        hasStock: productData.hasStock,
        stockQuantity: productData.stockQuantity,
        createdAt: new Date()
      });

      return { id: docRef.id, ...productData, image: imageData.url };
    } catch (error) {
      console.error('Error adding product:', error);
      throw error;
    }
  };

  // Eliminar producto
  const deleteProduct = async (id, imagePublicId) => {
    try {
      // Eliminar imagen de Cloudinary si existe
      if (imagePublicId) {
        await deleteProductImage(imagePublicId);
      }
      // Eliminar documento de Firestore
      await deleteDoc(doc(db, COLLECTION_NAME, id));
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  };

  // Obtener producto por ID
  const getProduct = (id) => {
    return products.find(p => p.id === id);
  };

  // Productos filtrados (búsqueda o todos)
  const filteredProducts = searchTerm ? searchResults : products;

  const value = {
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
export function useProducts() {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts debe usarse dentro de ProductProvider');
  }
  return context;
}
