import bcrypt from 'bcrypt';
import { prisma } from '../config/prisma';
import { UserRole } from '@prisma/client';

export const seedSuperAdmin = async () => {
    const email = 'admin123@gmail.com';
    const password = 'admin'; // User requested this password

    try {
        const existingAdmin = await prisma.user.findUnique({
            where: { email },
        });

        if (!existingAdmin) {
            console.log('👷 Initializing Superadmin account...');
            const hashedPassword = await bcrypt.hash(password, 10);

            await prisma.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    fullName: 'Super Admin',
                    phone: '000000000000', // Mandatory field
                    address: 'System',     // Mandatory field
                    birthDate: new Date('1990-01-01'), // Mandatory field
                    role: UserRole.SUPERADMIN,
                    isVerified: true,
                },
            });
            console.log('✅ Superadmin account created successfully');
        } else {
            // Ensure it is SUPERADMIN if it already exists
            if (existingAdmin.role !== UserRole.SUPERADMIN) {
                await prisma.user.update({
                    where: { email },
                    data: { role: UserRole.SUPERADMIN },
                });
                console.log('✅ Existing admin updated to SUPERADMIN role');
            }
        }
    } catch (error) {
        console.error('❌ Error seeding Superadmin:', error);
    }
};
