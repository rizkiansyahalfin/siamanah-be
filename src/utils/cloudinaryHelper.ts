// utils/cloudinaryHelper.ts
import cloudinary from "../config/cloudinary";

export const getImageIdFromUrl = (url: string) => {
    // Contoh URL: https://res.cloudinary.com/demo/image/upload/v123456/folder/my_image.jpg
    const splitUrl = url.split('/');
    const lastSegment = splitUrl.pop(); // my_image.jpg
    const imageId = lastSegment?.split('.')[0]; // my_image
    
    // Jika ada folder, logicnya lebih rumit sedikit.
    // Makanya Opsi 1 jauh lebih aman.
    return imageId; 
};

// Saat Delete
export const deleteImage = async (imageId: string) => {
    if (imageId) {
        await cloudinary.uploader.destroy(imageId);
    }
}
