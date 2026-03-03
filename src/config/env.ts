import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
    DATABASE_URL: z.string().url(),
    PORT: z.string().default('3000'),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    FRONTEND_URL: z.string().url(),
    BACKEND_URL: z.string().url(),
});

const envParsed = envSchema.safeParse(process.env);

if (!envParsed.success) {
    console.error('❌ Invalid environment variables:', JSON.stringify(envParsed.error.format(), null, 4));
    process.exit(1);
}

export const env = envParsed.data;
