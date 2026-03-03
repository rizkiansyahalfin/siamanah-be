import { NextFunction, Request, Response } from "express";
import { UserRole } from "@prisma/client";
import { prisma } from "../config/prisma";

export const roleGuard = (...allowedRoles: UserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user || !user.id) {
      return res.status(401).json({
        success: false,
        message: "Sesi tidak valid atau telah berakhir. Silakan login kembali."
      });
    }

    try {
      // Ambil data user terbaru dari database untuk akurasi role
      const userData = await prisma.user.findUnique({
        where: { id: user.id },
      });

      if (!userData) {
        return res.status(404).json({
          success: false,
          message: "Pengguna tidak ditemukan."
        });
      }

      // Cek apakah role user termasuk dalam role yang diizinkan
      if (!allowedRoles.includes(userData.role)) {
        return res.status(403).json({
          success: false,
          message: "Anda tidak memiliki izin (role) yang cukup untuk mengakses fitur ini."
        });
      }

      // Lanjut ke handler berikutnya
      next();
    } catch (error) {
      console.error("Role middleware error:", error);
      return res.status(500).json({
        success: false,
        message: "Terjadi kesalahan pada server saat memproses otorisasi."
      });
    }
  };
};