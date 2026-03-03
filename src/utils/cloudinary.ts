import { v2 as cloudinary } from "cloudinary";
import config from "./env";

cloudinary.config({
  cloud_name: String(config.CLOUDINARY_CLOUD_NAME),
  api_key: String(config.CLOUDINARY_API_KEY),
  api_secret: String(config.CLOUDINARY_API_SECRET),
});

export const uploadImage = (buffer: Buffer): Promise<string> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "fundraising/profile", resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        if (!result?.secure_url) return reject(new Error("Upload failed"));
        resolve(result.secure_url);
      }
    );

    stream.end(buffer);
  });
};

