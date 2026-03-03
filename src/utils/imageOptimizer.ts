import {
    buildCloudinaryImageUrl,
    CloudinaryImageSize,
    CLOUDINARY_IMAGE_SIZES,
    getUploadEagerTransformations,
    getUploadTransformation,
} from "../config/cloudinary";

export type OptimizedImageMetadata = {
    publicId: string;
    format: "webp";
    loading: "lazy";
    decoding: "async";
    src: string;
    srcSet: string;
    sizes: string;
    placeholder: string;
    variants: Record<CloudinaryImageSize, string>;
};

export const extractPublicIdFromCloudinaryUrl = (url: string): string | null => {
    if (!url) return null;

    const marker = "/upload/";
    const uploadIndex = url.indexOf(marker);
    if (uploadIndex === -1) return null;

    const pathAfterUpload = url.slice(uploadIndex + marker.length).split("?")[0];
    const segments = pathAfterUpload.split("/").filter(Boolean);
    if (segments.length === 0) return null;

    const versionIndex = segments.findIndex((segment) => /^v\d+$/.test(segment));
    const publicIdSegments =
        versionIndex >= 0 ? segments.slice(versionIndex + 1) : segments;

    if (publicIdSegments.length === 0) return null;

    const lastSegment = publicIdSegments[publicIdSegments.length - 1];
    publicIdSegments[publicIdSegments.length - 1] = lastSegment.replace(/\.[^/.]+$/, "");

    return publicIdSegments.join("/");
};

export const buildOptimizedImageMetadata = (publicId: string): OptimizedImageMetadata => {
    const variants = (Object.keys(CLOUDINARY_IMAGE_SIZES) as CloudinaryImageSize[]).reduce(
        (acc, size) => {
            acc[size] = buildCloudinaryImageUrl(publicId, size);
            return acc;
        },
        {} as Record<CloudinaryImageSize, string>,
    );

    const srcSet = [
        `${variants.thumbnail} 240w`,
        `${variants.medium} 768w`,
        `${variants.large} 1280w`,
    ].join(", ");

    return {
        publicId,
        format: "webp",
        loading: "lazy",
        decoding: "async",
        src: variants.large,
        srcSet,
        sizes: "(max-width: 768px) 100vw, 1280px",
        placeholder: variants.thumbnail,
        variants,
    };
};

export const imageUploadTransformations = {
    eager: getUploadEagerTransformations,
    upload: getUploadTransformation,
};
