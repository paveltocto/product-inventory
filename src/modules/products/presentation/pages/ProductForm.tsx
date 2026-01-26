import { useState, useRef, useEffect, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';
import { Button } from '../../../../shared/components';

interface ProductFormData {
  name: string;
  price: string;
  hasStock: boolean;
  stockQuantity: string;
}

interface FormErrors {
  name?: string;
  image?: string;
  price?: string;
  stockQuantity?: string;
  submit?: string;
}

const initialFormState: ProductFormData = {
  name: '',
  price: '',
  hasStock: true,
  stockQuantity: ''
};

export default function ProductForm() {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);

  const [form, setForm] = useState<ProductFormData>(initialFormState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentImageUrl, setCurrentImageUrl] = useState('');
  const [currentImagePublicId, setCurrentImagePublicId] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addProduct, updateProduct, getProduct, loading } = useProducts();
  const navigate = useNavigate();

  // Load product data if in edit mode
  useEffect(() => {
    if (isEditMode && id && !loading) {
      const product = getProduct(id);
      if (product) {
        setForm({
          name: product.name,
          price: product.price.toString(),
          hasStock: product.hasStock,
          stockQuantity: product.stockQuantity?.toString() || '',
        });
        setImagePreview(product.image);
        setCurrentImageUrl(product.image);
        setCurrentImagePublicId(product.imagePublicId || '');
      }
    }
  }, [isEditMode, id, getProduct, loading]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (form.name.length < 3) {
      newErrors.name = 'Name must be at least 3 characters';
    }

    // Image required only in create mode (not edit mode)
    if (!isEditMode && !imageFile) {
      newErrors.image = 'Image is required';
    }

    if (!form.price) {
      newErrors.price = 'Price is required';
    } else if (isNaN(Number(form.price)) || parseFloat(form.price) <= 0) {
      newErrors.price = 'Price must be a number greater than 0';
    }

    if (form.hasStock && form.stockQuantity) {
      if (isNaN(Number(form.stockQuantity)) || parseInt(form.stockQuantity) < 0) {
        newErrors.stockQuantity = 'Quantity must be a positive number';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;

    setForm(prev => ({ ...prev, [name]: newValue }));

    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setErrors(prev => ({ ...prev, image: 'File must be an image' }));
      return;
    }

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, image: 'Image must not exceed 5MB' }));
      return;
    }

    setImageFile(file);
    setErrors(prev => ({ ...prev, image: undefined }));

    // Create preview
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImagePreview(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) return;

    // In create mode, imageFile is required
    if (!isEditMode && !imageFile) return;

    setIsSubmitting(true);

    try {
      const productData = {
        name: form.name.trim(),
        price: parseFloat(form.price),
        hasStock: form.hasStock,
        stockQuantity: form.hasStock ? (parseInt(form.stockQuantity) || 0) : 0
      };

      if (isEditMode && id) {
        await updateProduct(id, productData, imageFile, currentImageUrl, currentImagePublicId);
      } else {
        await addProduct(productData, imageFile!);
      }

      navigate('/');
    } catch (error) {
      console.error('Error saving:', error);
      setErrors(prev => ({ ...prev, submit: 'Error saving product. Please try again.' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isEditMode ? 'Edit Product' : 'Add Product'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          {/* Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Product name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              disabled={isSubmitting}
              className={`w-full px-4 py-2 border rounded-lg transition-colors
                ${errors.name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}
                focus:ring-2 focus:border-transparent disabled:bg-gray-100`}
              placeholder="e.g. Gaming Laptop Pro"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Product image {isEditMode ? '(optional)' : '*'}
            </label>

            {!imagePreview ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
                  transition-colors hover:border-blue-400 hover:bg-blue-50
                  ${errors.image ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
              >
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
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p className="mt-2 text-sm text-gray-600">
                  <span className="font-medium text-blue-600">Click to upload</span>
                  {' '}or drag an image
                </p>
                <p className="mt-1 text-xs text-gray-500">PNG, JPG, WEBP up to 5MB</p>
              </div>
            ) : (
              <div className="relative">
                <div className="w-full h-64 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  disabled={isSubmitting}
                  className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full
                    hover:bg-red-700 transition-colors shadow-lg disabled:opacity-50"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />

            {errors.image && (
              <p className="mt-1 text-sm text-red-600">{errors.image}</p>
            )}
          </div>

          {/* Price */}
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
              Precio (S/) *
            </label>
            <input
              type="number"
              id="price"
              name="price"
              value={form.price}
              onChange={handleChange}
              step="0.01"
              min="0"
              disabled={isSubmitting}
              className={`w-full px-4 py-2 border rounded-lg transition-colors
                ${errors.price ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}
                focus:ring-2 focus:border-transparent disabled:bg-gray-100`}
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
                disabled={isSubmitting}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="hasStock" className="ml-2 text-sm font-medium text-gray-700">
                Product in stock
              </label>
            </div>

            {form.hasStock && (
              <div>
                <label htmlFor="stockQuantity" className="block text-sm font-medium text-gray-700 mb-1">
                  Stock quantity (optional)
                </label>
                <input
                  type="number"
                  id="stockQuantity"
                  name="stockQuantity"
                  value={form.stockQuantity}
                  onChange={handleChange}
                  min="0"
                  disabled={isSubmitting}
                  className={`w-full px-4 py-2 border rounded-lg transition-colors
                    ${errors.stockQuantity ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}
                    focus:ring-2 focus:border-transparent disabled:bg-gray-100`}
                  placeholder="0"
                />
                {errors.stockQuantity && (
                  <p className="mt-1 text-sm text-red-600">{errors.stockQuantity}</p>
                )}
              </div>
            )}
          </div>

          {/* General error */}
          {errors.submit && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{errors.submit}</p>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => navigate('/')} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Saving...
              </span>
            ) : (isEditMode ? 'Update Product' : 'Save Product')}
          </Button>
        </div>
      </form>
    </div>
  );
}
