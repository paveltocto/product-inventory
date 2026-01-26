interface StockBadgeProps {
  hasStock: boolean;
  quantity?: number;
}

export default function StockBadge({ hasStock, quantity }: StockBadgeProps) {
  if (hasStock) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        <span className="w-1.5 h-1.5 mr-1.5 bg-green-500 rounded-full"></span>
        {quantity !== undefined ? `${quantity} in stock` : 'In stock'}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
      <span className="w-1.5 h-1.5 mr-1.5 bg-red-500 rounded-full"></span>
      Out of stock
    </span>
  );
}
