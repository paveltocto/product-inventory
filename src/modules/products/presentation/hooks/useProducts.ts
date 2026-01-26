import { useContext } from 'react';
import { ProductContext, type ProductContextValue } from '../context/ProductProvider';

/**
 * Custom hook to access product context
 * @returns Product context value
 * @throws Error if used outside ProductProvider
 */
export function useProducts(): ProductContextValue {
  const context = useContext(ProductContext);

  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }

  return context;
}
