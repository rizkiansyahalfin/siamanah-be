import { PrismaClient, Prisma, UserRole } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import config from '../../utils/env';
import { randomInt } from 'crypto';
import { ApiError } from '../../utils/ApiError';

type User = Prisma.UserGetPayload<{}>;
type EmailVerification = Prisma.EmailVerificationGetPayload<{}>;
type RefreshToken = Prisma.RefreshTokenGetPayload<{}>;

export interface UserAuth {
    id: string;
    role: UserRole;
    isPro: boolean;
}

export type RegisterAdminPayload = {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    address: string;
    birthDate: Date;
}

export type FundraiserVerificationPayload = {
    phone: string;
    email: string;
    ktpNumber: string;
    bankAccountNumber: string;
}

export type RegisterAdminResult = {
    success: boolean;
    message: string;
    data: {
        userId: string;
        email: string;
        otpCode?: string;
        expiredAt?: Date;
    };
};

export type LoginResult = {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        fullName: string;
        email: string;
        role: string;
    };
};

export type LoginOtpRequired = {
    requiresOtp: true;
    userId: string;
};

export type RequestResetResult = {
    success: boolean;
    message?: string;
    otpCode?: string;
};

export interface IAuthRepository {
    findByEmail(email: string): Promise<User | null>;
    findById(userId: string): Promise<User | null>;
    register(payload: RegisterAdminPayload): Promise<RegisterAdminResult>;
    login(email: string, password: string): Promise<LoginResult>;
    verifyOtp(userId: string, otpCode: string): Promise<boolean>;
    generateOtp(userId: string): Promise<EmailVerification & { plainOtp: string }>;
    updatePassword(userId: string, newPassword: string): Promise<void>;
    saveRefreshToken(userId: string, token: string): Promise<RefreshToken>;
    findRefreshToken(token: string): Promise<RefreshToken | null>;
    revokeRefreshToken(token: string): Promise<RefreshToken>;
    upsertGoogleUser(email: string, name: string, uid: string, picture?: string, isVerified?: boolean): Promise<User>;
    verifyFundraiser(userId: string, payload: FundraiserVerificationPayload): Promise<User>;
}

export class AuthRepo implements IAuthRepository {
    constructor(private prisma: PrismaClient) { }

    async findByEmail(email: string): Promise<User | null> {
        return await this.prisma.user.findUnique({
            where: { email }
        })
    }

    async findById(userId: string): Promise<User | null> {
        return await this.prisma.user.findUnique({
            where: { id: userId }
        });
    }

    async login(email: string, password: string): Promise<LoginResult> {
        const user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw new ApiError(404, 'User not found');
        }

        if (!user.password) {
            throw new ApiError(400, "User has no password set");
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) throw new ApiError(401, "Invalid password");

        if (!user.isVerified) throw new ApiError(403, "Email not verified");

        // Password comparison is done in the service layer with bcrypt
        const accessToken = jwt.sign(
            { id: user.id, role: user.role },
            config.JWT_SECRET!
        );

        const refreshToken = jwt.sign(
            { id: user.id },
            process.env.JWT_REFRESH_SECRET!
        );

        await this.saveRefreshToken(user.id, refreshToken);

        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
            },
        }
    }

    async register(payload: RegisterAdminPayload): Promise<RegisterAdminResult> {
        const { fullName, email, password, phone, address, birthDate } = payload;

        if (!fullName || !email || !password) {
            throw new ApiError(400, 'fullname, email, and password are required');
        }

        if (!phone || !address || !birthDate) {
            throw new ApiError(400, 'phone, address, and birthDate are required');
        }

        const existingUser = await this.findByEmail(email)
        if (existingUser) {
            throw new ApiError(409, 'User already register');
        }

        const existingPhone = await this.prisma.user.findUnique({
            where: { phone }
        })
        if (existingPhone) {
            throw new ApiError(409, 'Phone already register');
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        if (isNaN(new Date(birthDate).getTime())) {
            throw new ApiError(400, "Invalid birthDate format");
        }

        const user = await this.prisma.user.create({
            data: {
                fullName,
                email,
                password: hashedPassword,
                role: "DONOR",
                phone,
                address,
                birthDate: new Date(birthDate),
            },
        });

        // Generate OTP and save to DB
        const plainOtp = randomInt(100000, 999999).toString();
        const hashedOtp = await bcrypt.hash(plainOtp, 10);
        const expiredAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        await this.prisma.emailVerification.create({
            data: {
                userId: user.id,
                otpCode: hashedOtp,
                expiredAt,
                isUsed: false,
            },
        });

        return {
            success: true,
            message: 'Registration successful',
            data: {
                userId: user.id,
                email: user.email,
                otpCode: plainOtp,
                expiredAt,
            },
        }
    }

    async generateOtp(userId: string): Promise<EmailVerification & { plainOtp: string }> {
        const plainOtp = randomInt(100000, 999999).toString();
        const hashedOtp = await bcrypt.hash(plainOtp, 10);
        const expiredAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        const verification = await this.prisma.emailVerification.create({
            data: {
                userId,
                otpCode: hashedOtp,
                expiredAt,
                isUsed: false,
            },
        });

        return { ...verification, plainOtp };
    }

    async verifyOtp(userId: string, otpCode: string): Promise<boolean> {
        const record = await this.prisma.emailVerification.findFirst({
            where: {
                userId,
                isUsed: false,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        if (!record) {
            throw new ApiError(404, "OTP not found");
        }

        if (record.expiredAt < new Date()) {
            throw new ApiError(400, "OTP expired");
        }

        const isValid = await bcrypt.compare(otpCode, record.otpCode);

        if (!isValid) {
            throw new ApiError(400, "Invalid OTP");
        }

        await this.prisma.$transaction(async (tx) => {
            await tx.emailVerification.update({
                where: { id: record.id },
                data: { isUsed: true },
            });

            await tx.user.update({
                where: { id: userId },
                data: { isVerified: true },
            });
        });

        return true;
    }

    async updatePassword(userId: string, newPassword: string): Promise<void> {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await this.prisma.user.update({
            where: { id: userId },
            data: { password: hashedPassword },
        });
    }

    async saveRefreshToken(userId: string, token: string) {
        return this.prisma.refreshToken.create({
            data: {
                userId,
                token,
            },
        });
    }

    async findRefreshToken(token: string) {
        return this.prisma.refreshToken.findUnique({
            where: { token },
        });
    }

    async revokeRefreshToken(token: string) {
        return this.prisma.refreshToken.update({
            where: { token },
            data: { revoked: true },
        });
    }

    async upsertGoogleUser(email: string, name: string, uid: string, picture?: string, isVerified: boolean = false) {
        return await this.prisma.user.upsert({
            where: { email },
            update: {
                googleId: uid,
                avatarUrl: picture,
                isVerified: isVerified,
            },
            create: {
                email,
                fullName: name || "User Tanpa Nama",
                googleId: uid,
                avatarUrl: picture,
                isVerified: isVerified,
            },
        });
    }

    async verifyFundraiser(userId: string, payload: FundraiserVerificationPayload): Promise<User> {
        const { phone, email, ktpNumber, bankAccountNumber } = payload;
        
        return await this.prisma.user.update({
            where: { id: userId },
            data: {
                phone,
                email,
                ktpNumber,
                bankAccountNumber,
                role: "FUNDRAISER"
            }
        });
    }
}

export default AuthRepo;
