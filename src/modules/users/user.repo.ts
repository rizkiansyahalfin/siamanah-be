import { Prisma, PrismaClient } from '@prisma/client';

export class UserRepository {
  constructor(private prisma: PrismaClient) { }
  async findFundraisers(whereClause: Prisma.UserWhereInput) {
    return await this.prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        categoryId: true,
        // Tambahkan field lain yang ingin ditampilkan (hindari password)
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  async createFundraiser(data: Prisma.UserCreateInput) {
    return await this.prisma.user.create({
      data,
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        categoryId: true,
        createdAt: true
      }
    });
  }
};
