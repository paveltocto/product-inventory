// Configuración de Cloudinary
// Para obtener estas credenciales:
// 1. Ve a https://cloudinary.com y crea una cuenta (o inicia sesión)
// 2. En el Dashboard, encontrarás tu "Cloud Name"
// 3. Ve a Settings > Upload > Upload presets
// 4. Crea un nuevo preset con "Signing Mode: Unsigned"

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'tu-cloud-name';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'tu-upload-preset';

const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

/**
 * Sube una imagen a Cloudinary
 * @param {File} file - Archivo de imagen a subir
 * @returns {Promise<{url: string, publicId: string}>} URL de la imagen y su public_id
 */
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', 'products');

  try {
    const response = await fetch(CLOUDINARY_URL, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Error al subir imagen');
    }

    const data = await response.json();

    return {
      url: data.secure_url,
      publicId: data.public_id
    };
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error);
    throw error;
  }
};

/**
 * Elimina una imagen de Cloudinary
 * Nota: Para eliminar imágenes desde el frontend necesitas un backend
 * o configurar un endpoint en Cloud Functions. Por ahora solo retornamos true.
 * Las imágenes huérfanas se pueden limpiar desde el dashboard de Cloudinary.
 * @param {string} publicId - Public ID de la imagen a eliminar
 */
export const deleteImage = async (publicId) => {
  // La eliminación desde el frontend requiere autenticación
  // Para producción, implementa esto en un backend o Cloud Function
  console.warn('Delete image requires backend implementation. PublicId:', publicId);
  return true;
};
