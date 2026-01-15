import { createContext, useContext, useState, useEffect } from 'react';

const ProductContext = createContext();

const STORAGE_KEY = 'product-inventory';

// Productos de ejemplo para inicializar
const initialProducts = [
  {
    id: '1',
    name: 'Laptop Gaming Pro',
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400',
    price: 1299.99,
    hasStock: true,
    stockQuantity: 15
  },
  {
    id: '2',
    name: 'Auriculares Bluetooth',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    price: 79.99,
    hasStock: true,
    stockQuantity: 50
  },
  {
    id: '3',
    name: 'Teclado Mecanico RGB',
    image: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=400',
    price: 149.99,
    hasStock: false,
    stockQuantity: 0
  }
];

export function ProductProvider({ children }) {
  const [products, setProducts] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : initialProducts;
  });

  const [searchTerm, setSearchTerm] = useState('');

  // Persistir en localStorage cuando cambian los productos
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }, [products]);

  // Agregar producto
  const addProduct = (product) => {
    const newProduct = {
      ...product,
      id: Date.now().toString()
    };
    setProducts(prev => [...prev, newProduct]);
    return newProduct;
  };

  // Actualizar producto
  const updateProduct = (id, updates) => {
    setProducts(prev =>
      prev.map(p => p.id === id ? { ...p, ...updates } : p)
    );
  };

  // Eliminar producto
  const deleteProduct = (id) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  // Obtener producto por ID
  const getProduct = (id) => {
    return products.find(p => p.id === id);
  };

  // Filtrar productos por búsqueda
  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const value = {
    products,
    filteredProducts,
    searchTerm,
    setSearchTerm,
    addProduct,
    updateProduct,
    deleteProduct,
    getProduct
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts debe usarse dentro de ProductProvider');
  }
  return context;
}
