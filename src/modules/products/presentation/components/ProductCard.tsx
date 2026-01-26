import type { SyntheticEvent } from 'react';
import { Link } from 'react-router-dom';
import StockBadge from './StockBadge';
import type { Product } from '../../domain';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { id, name, image, price, hasStock, stockQuantity } = product;

  const handleImageError = (e: SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = 'https://via.placeholder.com/400x400?text=No+image';
  };

  return (
    <Link
      to={`/product/${id}`}
      className="group bg-white rounded-xl shadow-sm border border-gray-200
                 overflow-hidden hover:shadow-lg transition-all duration-300
                 hover:-translate-y-1"
    >
      <div className="aspect-square overflow-hidden bg-gray-100 flex items-center justify-center">
        <img
          src={image}
          alt={name}
          className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
          onError={handleImageError}
        />
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
          {name}
        </h3>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-lg font-bold text-blue-600">
            S/ {price.toFixed(2)}
          </span>
          <StockBadge hasStock={hasStock} quantity={stockQuantity} />
        </div>
      </div>
    </Link>
  );
}
