import bcrypt from "bcrypt";
import { IProfileRepository, UpdateProfilePayload } from "./profile.repo";

export type UpdateProfileInput = {
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
};

export class ProfileService {
  constructor(private profileRepo: IProfileRepository) {}

  async getProfile(userId: string) {
    const profile = await this.profileRepo.getProfile(userId);
    if (!profile) throw new Error("User not found");
    return profile;
  }

  async updateProfile(
    userId: string,
    data: UpdateProfileInput
  ) {
    const payload: UpdateProfilePayload = {};

    if (typeof data.fullName !== "undefined") payload.fullName = data.fullName;
    if (typeof data.phone !== "undefined") payload.phone = data.phone;
    if (typeof data.avatarUrl !== "undefined") payload.avatarUrl = data.avatarUrl;

    const updated = await this.profileRepo.updateProfile(userId, payload);
    return updated;
  }

  async changePassword(
    userId: string,
    data: { oldPassword?: string; newPassword?: string }
  ) {
    const { oldPassword, newPassword } = data;
    if (!oldPassword || !newPassword) {
      throw new Error("Old and new password are required");
    }

    const currentHashedPassword = await this.profileRepo.getPassword(userId);
    if (!currentHashedPassword) throw new Error("User password not found");

    const isMatch = await bcrypt.compare(oldPassword, currentHashedPassword);
    if (!isMatch) throw new Error("Old password does not match");

    await this.profileRepo.updatePassword(userId, newPassword);
  }
}

export default ProfileService;
