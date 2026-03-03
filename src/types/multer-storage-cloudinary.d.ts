declare module 'multer-storage-cloudinary' {
  import { v2 as cloudinary } from 'cloudinary';
  import { StorageEngine } from 'multer';

  export interface Options {
    cloudinary: typeof cloudinary;
    // UPDATE DI SINI: params bisa berupa object ATAU function
    params?: 
      | {
          folder?: string;
          format?: string;
          public_id?: string;
          resource_type?: string;
          [key: string]: any;
        }
      | ((req: any, file: any) => Promise<any> | any); // Mengizinkan function async
  }

  export class CloudinaryStorage implements StorageEngine {
    constructor(options: Options);
    _handleFile(req: any, file: any, cb: any): void;
    _removeFile(req: any, file: any, cb: any): void;
  }
}