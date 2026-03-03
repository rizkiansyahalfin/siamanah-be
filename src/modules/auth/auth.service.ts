import bcrypt from 'bcrypt';
import { IAuthRepository } from './auth.repo';
import { sendEmail } from '../../utils/apiKey';
import PrismaInstance from '../../database';
import config from '../../utils/env';
import jwt from 'jsonwebtoken'
import { authAdmin } from '../../config/firebase';
import { ApiError } from '../../utils/ApiError';

export class AuthService {
  constructor(private authRepo: IAuthRepository, private prisma: typeof PrismaInstance) { }

  async register(data: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    address: string;
    birthDate: Date;
  }) {
    const result = await this.authRepo.register(data);

    // Send OTP email
    if (result.data.otpCode) {
      const styledHtml = this.generateEmailHtml(
        result.data.otpCode,
        result.data.expiredAt!,
        "Verifikasi Akun",
        data.fullName
      );

      await sendEmail({
        to: result.data.email,
        subject: "Kode Verifikasi OTP",
        html: styledHtml,
      });
    }
    
    // Link guest donations to user account if email matches
    if (result.data.userId) {
        const linkedCount = await this.prisma.donation.updateMany({
          where: {
            guestEmail: data.email.toLowerCase().trim(),
            donorId: null, // Only link donations that haven't been linked yet
          },
          data: {
            donorId: result.data.userId,
          },
        });

        if (linkedCount.count > 0) {
          console.log(`✅ Linked ${linkedCount.count} guest donation(s) to user ${result.data.userId}`);
        }
    }

    // Strip OTP from response in production
    if (config.NODE_ENV !== "development") {
      delete result.data.otpCode;
      delete result.data.expiredAt;
    }

    return result;
  }

  async login(email: string, password: string) {
    const user = await this.authRepo.findByEmail(email);

    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }

    if (!user.password) {
      throw new ApiError(400, "User has no password set");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid email or password');
    }

    // If user is not verified, require OTP
    if (!user.isVerified) {
      // Generate and send a new OTP
      const otp = await this.authRepo.generateOtp(user.id);

      const styledHtml = this.generateEmailHtml(
        otp.plainOtp,
        otp.expiredAt,
        "Verifikasi Login",
        user.fullName
      );

      await sendEmail({
        to: user.email,
        subject: "Kode Verifikasi OTP Login",
        html: styledHtml,
      });

      return {
        requiresOtp: true as const,
        userId: user.id,
      };
    }

    // User is verified — return token
    const result = await this.authRepo.login(email, password);

    // Link guest donations to user account if email matches (if not already linked)
    if (user.id) {
      try {
        const linkedCount = await this.prisma.donation.updateMany({
          where: {
            guestEmail: email.toLowerCase().trim(),
            donorId: null, // Only link donations that haven't been linked yet
          },
          data: {
            donorId: user.id,
          },
        });

        if (linkedCount.count > 0) {
          console.log(`✅ Linked ${linkedCount.count} guest donation(s) to user ${user.id} during login`);
        }
      } catch (error) {
        // Log error but don't fail login
        console.error("Failed to link guest donations during login:", error);
      }
    }

    return result;
  }

  async verifyOtp(userId: string, otpCode: string) {
    const verified = await this.authRepo.verifyOtp(userId, otpCode);

    if (verified) {
      // After successful OTP verification, get user and return tokens
      const user = await this.authRepo.findById(userId);

      if (!user) {
        throw new ApiError(404, 'User not found');
      }

      // Generate tokens
      const accessToken = jwt.sign(
        { id: user.id, role: user.role },
        config.JWT_SECRET!
      );

      const refreshToken = jwt.sign(
        { id: user.id },
        process.env.JWT_REFRESH_SECRET!
      );

      // Save refresh token
      await this.authRepo.saveRefreshToken(user.id, refreshToken);

      return {
        verified: true,
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
        },
      };
    }

    return { verified: false };
  }

  async resendOtp(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) throw new ApiError(404, "User not found");
    const otp = await this.authRepo.generateOtp(userId);

    const styledHtml = this.generateEmailHtml(
      otp.plainOtp,
      otp.expiredAt,
      "Kirim Ulang Kode OTP",
      user.fullName
    );

    await sendEmail({
      to: user.email,
      subject: "Kirim Ulang Kode Verifikasi OTP",
      html: styledHtml,
    });

    return {
      success: true,
      ...(process.env.NODE_ENV === "development" && {
        otpCode: otp.plainOtp,
        expiredAt: otp.expiredAt,
      }),
    };
  }

  async getMe(userId: string) {
    const user = await this.authRepo.findById(userId);

    if (!user) throw new ApiError(404, "User not found");

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatarUrl: user.avatarUrl,
      isVerified: user.isVerified,
    };
  }

  async forgotPassword(email: string) {
    const user = await this.authRepo.findByEmail(email);

    if (!user) {
      // Don't reveal whether email exists for security
      return { success: true, message: "Jika email terdaftar, kode OTP telah dikirim." };
    }

    const otp = await this.authRepo.generateOtp(user.id);

    const styledHtml = this.generateEmailHtml(
      otp.plainOtp,
      otp.expiredAt,
      "Reset Password",
      user.fullName
    );

    await sendEmail({
      to: user.email,
      subject: "Kode OTP Reset Password",
      html: styledHtml,
    });

    return {
      success: true,
      message: "Kode OTP telah dikirim ke email Anda.",
      ...(process.env.NODE_ENV === "development" && {
        otpCode: otp.plainOtp,
      }),
    };
  }

  async resetPassword(email: string, otpCode: string, newPassword: string) {
    const user = await this.authRepo.findByEmail(email);
    if (!user) throw new ApiError(404, "User not found");

    // Verify OTP
    await this.authRepo.verifyOtp(user.id, otpCode);

    // Update password
    await this.authRepo.updatePassword(user.id, newPassword);

    return { success: true, message: "Password berhasil direset." };
  }

  private generateEmailHtml(otpCode: string, expiredAt: Date, title: string, userName?: string): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e1e1e1; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #3b82f6; color: white; padding: 20px; text-align: center;">
          <h2 style="margin: 0;">${title}</h2>
        </div>
        <div style="padding: 30px; background-color: #ffffff; text-align: center;">
          <p style="font-size: 16px; color: #333;">Halo${userName ? ` <strong>${userName}</strong>` : ''},</p>
          <p style="font-size: 16px; color: #333;">Berikut adalah kode OTP Anda:</p>
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0; display: inline-block;">
            <h1 style="margin: 0; font-size: 36px; letter-spacing: 5px; color: #1f2937;">${otpCode}</h1>
          </div>
          <p style="font-size: 14px; color: #6b7280;">Kode ini berlaku sampai ${expiredAt.toLocaleString('id-ID')}. Jangan berikan kode ini kepada siapapun.</p>
        </div>
        <div style="background-color: #f9fafb; padding: 15px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e1e1e1;">
          <p>&copy; ${new Date().getFullYear()} Fundraising Platform</p>
        </div>
      </div>
    `;
  }

  async refreshToken(refreshToken: string) {
    if (!refreshToken) {
      throw new ApiError(400, "Refresh token required");
    }

    // 1. verify refresh token
    const payload = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET!
    ) as { id: string };

    // 2. cek di database
    const storedToken = await this.authRepo.findRefreshToken(refreshToken);

    if (!storedToken || storedToken.revoked) {
      throw new ApiError(401, "Invalid refresh token");
    }

    // 3. bikin access token baru
    const accessToken = jwt.sign(
      { id: payload.id },
      process.env.JWT_SECRET!,
      { expiresIn: '15m' }
    );

    return { accessToken };
  }

  async logout(refreshToken: string) {
    if (!refreshToken) {
      throw new ApiError(400, "Refresh token required");
    }

    try {
      // Check if token exists before revoking to avoid Prisma error
      const token = await this.authRepo.findRefreshToken(refreshToken);
      if (token) {
        await this.authRepo.revokeRefreshToken(refreshToken);
      }
    } catch (error) {
      console.error("Logout error (ignored):", error);
    }

    return { message: "Logout success" };
  }

  async verifyAndUpsertGoogleUser(idToken: string) {
    // 1. Verifikasi token ke Firebase
    const decodedToken = await authAdmin.verifyIdToken(idToken);
    const { email, name, picture, uid, email_verified } = decodedToken;

    if (!email) {
      throw new ApiError(400, "Email tidak valid atau tidak ditemukan di akun Google");
    }

    // 2. Panggil layer Repository untuk simpan/update data
    const user = await this.authRepo.upsertGoogleUser(
      email,
      name,
      uid,
      picture,
      email_verified || true
    );

    // 3. Generate internal JWT
    const accessToken = jwt.sign(
      { id: user.id, role: user.role },
      config.JWT_SECRET!
    );

    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET!
    );

    await this.authRepo.saveRefreshToken(user.id, refreshToken);
    
    return { user, accessToken, refreshToken }; 
  }

  async verifyFundraiser(userId: string, data: { phone: string, email: string, ktpNumber: string, bankAccountNumber: string }) {
    // 1. Validate data (simple validation for now)
    if (!data.phone || !data.email || !data.ktpNumber || !data.bankAccountNumber) {
        throw new ApiError(400, "Semua data harus diisi");
    }

    // 2. Update user info and role
    const updatedUser = await this.authRepo.verifyFundraiser(userId, data);

    return {
        success: true,
        message: "Selamat! Anda sekarang adalah seorang Fundraiser.",
        user: {
            id: updatedUser.id,
            fullName: updatedUser.fullName,
            email: updatedUser.email,
            role: updatedUser.role,
        }
    };
  }

}

export default AuthService;
