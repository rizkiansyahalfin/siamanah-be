import { Request, Response } from 'express';
import { AuthService } from '../auth/auth.service';
import { successResponse } from '../../utils/response';
import { asyncHandler } from '../../utils/asyncHandler';

export class AuthController {
  constructor(private authService: AuthService) { }

  register = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.authService.register(req.body);
    successResponse(res, "Register success", result, null, 201);
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await this.authService.login(email, password);
    successResponse(res, "Login success", result);
  });

  verifyOtp = asyncHandler(async (req: Request, res: Response) => {
    const { userId, otpCode } = req.body;

    if (!userId || !otpCode) {
      throw new Error("userId & otpCode required");
    }

    const result = await this.authService.verifyOtp(userId, otpCode);
    successResponse(res, "OTP verified successfully", result);
  });

  resendOtp = asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.body;

    if (!userId) {
      throw new Error("userId is required");
    }

    const result = await this.authService.resendOtp(userId);
    successResponse(res, "OTP resent successfully", result);
  });

  me = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.id;
    if (!userId) throw new Error("Unauthorized");

    const user = await this.authService.getMe(userId);
    successResponse(res, "User data retrieved", user);
  });

  forgotPassword = asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;

    if (!email) {
      throw new Error("Email is required");
    }

    const result = await this.authService.forgotPassword(email);
    successResponse(res, result.message || "OTP sent", result);
  });

  resetPassword = asyncHandler(async (req: Request, res: Response) => {
    const { email, otpCode, newPassword } = req.body;

    if (!email || !otpCode || !newPassword) {
      throw new Error("email, otpCode, and newPassword are required");
    }

    const result = await this.authService.resetPassword(email, otpCode, newPassword);
    successResponse(res, result.message || "Password reset successful", result);
  });

  refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;

    const result = await this.authService.refreshToken(refreshToken);

    successResponse(res, "Refresh token success", result);
  });

  logout = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;

    const result = await this.authService.logout(refreshToken);

    successResponse(res, "Logout success", result);
  });

  googleAuthHandler = asyncHandler(async (req: Request, res: Response) => {
    const { idToken } = req.body;

    if (!idToken) {
      throw new Error("ID Token wajib disertakan");
    }
    // Controller hanya lempar data ke Service
    const { user, accessToken, refreshToken } = await this.authService.verifyAndUpsertGoogleUser(idToken);

    successResponse(res, "Google authentication success", { 
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        avatarUrl: user.avatarUrl,
      }, 
      token: accessToken,
      refreshToken 
    });
  });

  verifyFundraiser = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.id;
    if (!userId) throw new Error("Unauthorized");

    const result = await this.authService.verifyFundraiser(userId, req.body);
    successResponse(res, result.message, result.user);
  });
}

export default AuthController;
