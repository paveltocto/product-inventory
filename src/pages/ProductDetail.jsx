import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { Button, StockBadge } from '../components';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getProduct, deleteProduct, loading } = useProducts();
  const [isDeleting, setIsDeleting] = useState(false);

  const product = getProduct(id);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <svg className="animate-spin h-8 w-8 text-blue-600" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <h3 className="mt-2 text-lg font-medium text-gray-900">Producto no encontrado</h3>
        <p className="mt-1 text-gray-500">El producto que buscas no existe o fue eliminado.</p>
        <div className="mt-6">
          <Link to="/" className="text-blue-600 hover:text-blue-700 font-medium">
            Volver al listado
          </Link>
        </div>
      </div>
    );
  }

  const handleDelete = async () => {
    if (window.confirm(`¿Estas seguro de eliminar "${product.name}"?`)) {
      setIsDeleting(true);
      try {
        await deleteProduct(id, product.imagePublicId);
        navigate('/');
      } catch (error) {
        console.error('Error al eliminar:', error);
        setIsDeleting(false);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Breadcrumb */}
      <nav className="mb-6">
        <Link to="/" className="text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Volver al listado
        </Link>
      </nav>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="grid md:grid-cols-2 gap-0">
          {/* Imagen */}
          <div className="aspect-square bg-gray-100">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/600x600?text=Sin+imagen';
              }}
            />
          </div>

          {/* Informacion */}
          <div className="p-8 flex flex-col">
            <div className="flex-1">
              <div className="mb-4">
                <StockBadge hasStock={product.hasStock} quantity={product.stockQuantity} />
              </div>

              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {product.name}
              </h1>

              <div className="mb-6">
                <span className="text-4xl font-bold text-blue-600">
                  ${product.price.toFixed(2)}
                </span>
              </div>

              {product.hasStock && product.stockQuantity > 0 && (
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Disponibilidad:</span>{' '}
                    {product.stockQuantity} unidades en inventario
                  </p>
                </div>
              )}

              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-sm font-medium text-gray-500 mb-2">Detalles del producto</h3>
                <dl className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <dt className="text-gray-500">ID:</dt>
                    <dd className="text-gray-900 font-mono">{product.id}</dd>
                  </div>
                  <div className="flex justify-between text-sm">
                    <dt className="text-gray-500">Estado:</dt>
                    <dd className={product.hasStock ? 'text-green-600' : 'text-red-600'}>
                      {product.hasStock ? 'Disponible' : 'Agotado'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Acciones */}
            <div className="flex gap-3 mt-8 pt-6 border-t border-gray-200">
              <Button variant="danger" onClick={handleDelete} disabled={isDeleting} className="flex-1">
                {isDeleting ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Eliminando...
                  </span>
                ) : 'Eliminar'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
