import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary";
import {
    buildOptimizedImageMetadata,
    imageUploadTransformations,
} from "../utils/imageOptimizer";

const storage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => {
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;

        return {
            folder: "fundriser",
            public_id: uniqueSuffix,
            resource_type: "image",
            transformation: imageUploadTransformations.upload(),
            eager: imageUploadTransformations.eager(),
            eager_async: true,
        };
    },
});


const fileFilter: multer.Options["fileFilter"] = (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
        cb(new Error("File must be an image"));
    }
    cb(null, true);
};

const baseUpload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024,
    },
});

const single: multer.Multer["single"] = (fieldName: string) => {
    const handler = baseUpload.single(fieldName);

    return (req, res, next) => {
        handler(req, res, (error) => {
            if (error) return next(error);

            const uploadedFile = req.file as (Express.Multer.File & {
                filename?: string;
                optimizedImage?: ReturnType<typeof buildOptimizedImageMetadata>;
                path?: string;
            }) | undefined;

            if (uploadedFile?.filename) {
                const optimizedImage = buildOptimizedImageMetadata(uploadedFile.filename);
                uploadedFile.optimizedImage = optimizedImage;
                uploadedFile.path = optimizedImage.src;
            }

            next();
        });
    };
};

export const upload: multer.Multer = {
    ...baseUpload,
    single,
};
