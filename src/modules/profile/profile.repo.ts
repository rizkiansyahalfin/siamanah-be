import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

export type UpdateProfilePayload = {
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
};

export interface IProfileRepository {
  getProfile(userId: string): Promise<{
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    avatarUrl: string | null;
    role: string;
  } | null>;
  updateProfile(
    userId: string,
    data: UpdateProfilePayload
  ): Promise<{
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    avatarUrl: string | null;
    role: string;
  }>;
  updatePassword(userId: string, newPassword: string): Promise<void>;
  getPassword(userId: string): Promise<string | null>;
}

export class ProfileRepo implements IProfileRepository {
  constructor(private prisma: PrismaClient) {}

  async getProfile(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        avatarUrl: true,
        role: true,
      },
    });
  }

  async updateProfile(userId: string, data: UpdateProfilePayload) {
    return this.prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        avatarUrl: true,
        role: true,
      },
    });
  }

  async updatePassword(userId: string, newPassword: string) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
  }

  async getPassword(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { password: true },
    });
    return user?.password || null;
  }
}

export default ProfileRepo;
