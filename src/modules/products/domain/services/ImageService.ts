/**
 * Image Upload Result
 */
export interface ImageUploadResult {
  url: string;
  publicId: string;
}

/**
 * Image Service Interface (Port)
 * Defines the contract for image upload/delete operations
 */
export interface ImageService {
  /**
   * Upload an image file
   * @param file Image file to upload
   * @returns Upload result with URL and public ID
   */
  upload(file: File): Promise<ImageUploadResult>;

  /**
   * Delete an image by public ID
   * @param publicId Public ID of the image to delete
   */
  delete(publicId: string): Promise<void>;
}
