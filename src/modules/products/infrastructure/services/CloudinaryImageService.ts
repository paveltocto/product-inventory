import type { ImageService, ImageUploadResult } from '../../domain';

interface CloudinaryResponse {
  secure_url: string;
  public_id: string;
  error?: {
    message: string;
  };
}

/**
 * Cloudinary Image Service (Adapter)
 * Implements ImageService interface using Cloudinary API
 */
export class CloudinaryImageService implements ImageService {
  private readonly cloudName: string;
  private readonly uploadPreset: string;
  private readonly uploadUrl: string;

  constructor() {
    this.cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'your-cloud-name';
    this.uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'your-upload-preset';
    this.uploadUrl = `https://api.cloudinary.com/v1_1/${this.cloudName}/image/upload`;
  }

  /**
   * Upload an image to Cloudinary
   */
  async upload(file: File): Promise<ImageUploadResult> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', this.uploadPreset);
    formData.append('folder', 'products');

    try {
      const response = await fetch(this.uploadUrl, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error: CloudinaryResponse = await response.json();
        throw new Error(error.error?.message || 'Error uploading image');
      }

      const data: CloudinaryResponse = await response.json();

      return {
        url: data.secure_url,
        publicId: data.public_id,
      };
    } catch (error) {
      console.error('Error uploading to Cloudinary:', error);
      throw error;
    }
  }

  /**
   * Delete an image from Cloudinary
   * Note: Deletion from frontend requires backend implementation
   */
  async delete(publicId: string): Promise<void> {
    // Deletion from the frontend requires authentication
    // For production, implement this in a backend or Cloud Function
    console.warn('Delete image requires backend implementation. PublicId:', publicId);
  }
}
