import { v2 as cloudinary } from "cloudinary";
import { TransformationOptions } from "cloudinary";
import config from "../utils/env";

cloudinary.config({
    cloud_name: String(config.CLOUDINARY_CLOUD_NAME),
    api_key: String(config.CLOUDINARY_API_KEY),
    api_secret: String(config.CLOUDINARY_API_SECRET),
});

export const CLOUDINARY_IMAGE_SIZES = {
    thumbnail: {
        width: 240,
        height: 240,
        crop: "fill",
        gravity: "auto",
    },
    medium: {
        width: 768,
        height: 768,
        crop: "limit",
    },
    large: {
        width: 1280,
        height: 1280,
        crop: "limit",
    },
} as const;

export type CloudinaryImageSize = keyof typeof CLOUDINARY_IMAGE_SIZES;

export const CLOUDINARY_BASE_TRANSFORMATION: TransformationOptions = {
    fetch_format: "webp",
    quality: "auto:good",
    flags: "progressive",
};

export const getUploadTransformation = (): TransformationOptions[] => {
    return [
        {
            ...CLOUDINARY_BASE_TRANSFORMATION,
            ...CLOUDINARY_IMAGE_SIZES.large,
        },
    ];
};

export const getUploadEagerTransformations = (): TransformationOptions[] => {
    return (Object.keys(CLOUDINARY_IMAGE_SIZES) as CloudinaryImageSize[]).map((size) => ({
        ...CLOUDINARY_BASE_TRANSFORMATION,
        ...CLOUDINARY_IMAGE_SIZES[size],
    }));
};

export const buildCloudinaryImageUrl = (
    publicId: string,
    size: CloudinaryImageSize = "large",
): string => {
    return cloudinary.url(publicId, {
        secure: true,
        resource_type: "image",
        transformation: [
            {
                ...CLOUDINARY_BASE_TRANSFORMATION,
                ...CLOUDINARY_IMAGE_SIZES[size],
            },
        ],
    });
};

export default cloudinary;
