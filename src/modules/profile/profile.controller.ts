import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { ProfileService } from "./profile.service";

export class ProfileController {
  constructor(private profileService: ProfileService) {}

  getProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.id;
    if (!userId) throw new Error("Unauthorized");

    const profile = await this.profileService.getProfile(userId);
    successResponse(res, "Profile fetched", profile);
  });

  updateProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.id;
    if (!userId) throw new Error("Unauthorized");

    const file = req.file as (Express.Multer.File & { path?: string }) | undefined;
    const { fullName, phone } = req.body as { fullName?: string; phone?: string };
    const profile = await this.profileService.updateProfile(userId, {
      fullName,
      phone,
      avatarUrl: file?.path,
    });

    successResponse(res, "Profile updated", profile);
  });

  changePassword = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.id;
    if (!userId) throw new Error("Unauthorized");

    const { oldPassword, newPassword } = req.body;
    await this.profileService.changePassword(userId, { oldPassword, newPassword });

    successResponse(res, "Password updated successfully");
  });
}

export default ProfileController;
