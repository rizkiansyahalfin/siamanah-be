export {};

declare global {
    namespace Express {
      namespace Multer {
        interface File {
          optimizedImage?: {
            publicId: string;
            format: "webp";
            loading: "lazy";
            decoding: "async";
            src: string;
            srcSet: string;
            sizes: string;
            placeholder: string;
            variants: {
              thumbnail: string;
              medium: string;
              large: string;
            };
          };
        }
      }

      interface Request {
        startTime?: number;
        apiKey?: string;
        user?: {
            id?: string;
            role?: string;
            isPro?: boolean;
        }
      }
    }
}
