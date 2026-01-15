import type { ImageUploadResult, CloudinaryResponse } from '../types';

// Cloudinary Configuration
// To get these credentials:
// 1. Go to https://cloudinary.com and create an account (or sign in)
// 2. In the Dashboard, you'll find your "Cloud Name"
// 3. Go to Settings > Upload > Upload presets
// 4. Create a new preset with "Signing Mode: Unsigned"

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'your-cloud-name';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'your-upload-preset';

const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

/**
 * Uploads an image to Cloudinary
 * @param file - Image file to upload
 * @returns Promise with the image URL and public_id
 */
export const uploadImage = async (file: File): Promise<ImageUploadResult> => {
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
      const error: CloudinaryResponse = await response.json();
      throw new Error(error.error?.message || 'Error uploading image');
    }

    const data: CloudinaryResponse = await response.json();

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
 * Deletes an image from Cloudinary
 * Note: Deleting images from the frontend requires a backend
 * or a Cloud Functions endpoint. For now, we just return true.
 * Orphan images can be cleaned up from the Cloudinary dashboard.
 * @param publicId - Public ID of the image to delete
 */
export const deleteImage = async (publicId: string): Promise<boolean> => {
  // Deletion from the frontend requires authentication
  // For production, implement this in a backend or Cloud Function
  console.warn('Delete image requires backend implementation. PublicId:', publicId);
  return true;
};
