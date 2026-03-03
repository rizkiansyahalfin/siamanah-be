import bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';
import { UserRepository } from './user.repo';

export class UserService {
  constructor(private userRepository: UserRepository) {}

  async getFundraisers(categoryId?: string, search?: string) {
    const whereClause: Prisma.UserWhereInput = {
      role: 'FUNDRAISER',
      ...(categoryId && { categoryId: categoryId }), // Ini untuk WHERE clause, bukan CREATE
      ...(search && {
        fullName: { contains: search, mode: 'insensitive' },
      }),
    };

    return await this.userRepository.findFundraisers(whereClause);
  }

  async createFundraiserByAdmin(payload: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    address: string;
    birthDate: Date;
    categoryId: string;
  }) {
    const hashedPassword = await bcrypt.hash(payload.password, 10);

    // PERBAIKAN: Untuk CREATE, gunakan connect karena category adalah relasi
    const userData: Prisma.UserCreateInput = {
      fullName: payload.fullName,
      email: payload.email,
      password: hashedPassword,
      phone: payload.phone,
      address: payload.address,
      birthDate: payload.birthDate,
      role: 'FUNDRAISER',
      // Gunakan connect untuk relasi
      category: {
        connect: { id: payload.categoryId }
      }
    };

    return await this.userRepository.createFundraiser(userData);
  }
}