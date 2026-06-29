import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

// Configure Cloudinary using environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload a local file to Cloudinary and delete the local file post-upload
 * @param {string} filePath - Path to local file
 * @returns {Promise<{ secure_url: string, public_id: string }>} Cloudinary upload results
 */
export const uploadToCloudinary = async (filePath) => {
  try {
    if (!filePath) return null;
    const result = await cloudinary.uploader.upload(filePath, {
      folder: 'shopnest_products',
    });
    
    // Cleanup local temp file
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    return {
      secure_url: result.secure_url,
      public_id: result.public_id,
    };
  } catch (error) {
    // Cleanup local temp file even on error
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    console.error(`Cloudinary upload failed: ${error.message}`);
    throw new Error('Cloudinary image upload failed');
  }
};

/**
 * Delete an image asset from Cloudinary using its public_id
 * @param {string} publicId - Cloudinary asset ID
 * @returns {Promise<any>} Cloudinary deletion result
 */
export const deleteFromCloudinary = async (publicId) => {
  try {
    if (!publicId) return null;
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error(`Cloudinary asset deletion failed: ${error.message}`);
    throw new Error('Cloudinary asset deletion failed');
  }
};
