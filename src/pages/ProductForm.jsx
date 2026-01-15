import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { Button } from '../components';

const initialFormState = {
  name: '',
  image: '',
  price: '',
  hasStock: true,
  stockQuantity: ''
};

export default function ProductForm() {
  const [form, setForm] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [imagePreview, setImagePreview] = useState('');
  const { addProduct } = useProducts();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = 'El nombre es requerido';
    } else if (form.name.length < 3) {
      newErrors.name = 'El nombre debe tener al menos 3 caracteres';
    }

    if (!form.image.trim()) {
      newErrors.image = 'La URL de la imagen es requerida';
    }

    if (!form.price) {
      newErrors.price = 'El precio es requerido';
    } else if (isNaN(form.price) || parseFloat(form.price) <= 0) {
      newErrors.price = 'El precio debe ser un numero mayor a 0';
    }

    if (form.hasStock && form.stockQuantity) {
      if (isNaN(form.stockQuantity) || parseInt(form.stockQuantity) < 0) {
        newErrors.stockQuantity = 'La cantidad debe ser un numero positivo';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;

    setForm(prev => ({ ...prev, [name]: newValue }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    if (name === 'image' && value) {
      setImagePreview(value);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    addProduct({
      name: form.name.trim(),
      image: form.image.trim(),
      price: parseFloat(form.price),
      hasStock: form.hasStock,
      stockQuantity: form.hasStock ? (parseInt(form.stockQuantity) || 0) : 0
    });

    navigate('/');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Agregar Producto</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          {/* Nombre */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Nombre del producto *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg transition-colors
                ${errors.name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}
                focus:ring-2 focus:border-transparent`}
              placeholder="Ej: Laptop Gaming Pro"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Imagen URL */}
          <div>
            <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
              URL de la imagen *
            </label>
            <input
              type="url"
              id="image"
              name="image"
              value={form.image}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg transition-colors
                ${errors.image ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}
                focus:ring-2 focus:border-transparent`}
              placeholder="https://ejemplo.com/imagen.jpg"
            />
            {errors.image && (
              <p className="mt-1 text-sm text-red-600">{errors.image}</p>
            )}
            {imagePreview && (
              <div className="mt-3">
                <p className="text-sm text-gray-500 mb-2">Vista previa:</p>
                <img
                  src={imagePreview}
                  alt="Vista previa"
                  className="w-32 h-32 object-cover rounded-lg border border-gray-200"
                  onError={() => setImagePreview('')}
                />
              </div>
            )}
          </div>

          {/* Precio */}
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
              Precio ($) *
            </label>
            <input
              type="number"
              id="price"
              name="price"
              value={form.price}
              onChange={handleChange}
              step="0.01"
              min="0"
              className={`w-full px-4 py-2 border rounded-lg transition-colors
                ${errors.price ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}
                focus:ring-2 focus:border-transparent`}
              placeholder="0.00"
            />
            {errors.price && (
              <p className="mt-1 text-sm text-red-600">{errors.price}</p>
            )}
          </div>

          {/* Stock */}
          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="hasStock"
                name="hasStock"
                checked={form.hasStock}
                onChange={handleChange}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="hasStock" className="ml-2 text-sm font-medium text-gray-700">
                Producto en stock
              </label>
            </div>

            {form.hasStock && (
              <div>
                <label htmlFor="stockQuantity" className="block text-sm font-medium text-gray-700 mb-1">
                  Cantidad en stock (opcional)
                </label>
                <input
                  type="number"
                  id="stockQuantity"
                  name="stockQuantity"
                  value={form.stockQuantity}
                  onChange={handleChange}
                  min="0"
                  className={`w-full px-4 py-2 border rounded-lg transition-colors
                    ${errors.stockQuantity ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}
                    focus:ring-2 focus:border-transparent`}
                  placeholder="0"
                />
                {errors.stockQuantity && (
                  <p className="mt-1 text-sm text-red-600">{errors.stockQuantity}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Botones */}
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => navigate('/')}>
            Cancelar
          </Button>
          <Button type="submit">
            Guardar Producto
          </Button>
        </div>
      </form>
    </div>
  );
}
