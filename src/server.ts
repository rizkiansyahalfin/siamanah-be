import app from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';

const startServer = async () => {
    try {
        // Connect to database
        await prisma.$connect();
        console.log('✅ Database connected successfully');

        // Seed Superadmin
        const { seedSuperAdmin } = await import('./utils/superadmin.init');
        await seedSuperAdmin();

        app.listen(env.PORT, () => {
            console.log(`🚀 Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
        });
    } catch (error) {
        console.error('❌ Error starting server:', error);
        process.exit(1);
    }
};

startServer();
