// services/donation.service.ts
import { Donation, Prisma } from "@prisma/client";
import { CreateDonationInput, DonationFilter, DonationRepository, UpdateDonationInput } from "./donation.repo";
import { sendEmail } from "../../utils/apiKey";
import { env } from "../../config/env";

export class DonationService {
    constructor(private donationRepo: DonationRepository) { }

    /**
     * Static list of available payment methods.
     * This matches the structure expected by the frontend mock data.
     * Can be replaced by DB-driven or gateway-driven config later.
     */
    getPaymentMethods() {
        return [
            {
                id: "pm-qris",
                name: "QRIS",
                type: "QR",
                provider: "MIDTRANS",
                isActive: true,
            },
            {
                id: "pm-va-bca",
                name: "BCA Virtual Account",
                type: "VA",
                provider: "MIDTRANS",
                isActive: true,
            },
            {
                id: "pm-va-bni",
                name: "BNI Virtual Account",
                type: "VA",
                provider: "MIDTRANS",
                isActive: true,
            },
            {
                id: "pm-ewallet-gopay",
                name: "GoPay",
                type: "EWALLET",
                provider: "MIDTRANS",
                isActive: true,
            },
        ];
    }

    async getAllDonations(filters: DonationFilter): Promise<Donation[]> {
        return await this.donationRepo.findAll(filters);
    }

    async getUserDonations(userId: string): Promise<Donation[]> {
        return await this.donationRepo.findByDonorId(userId);
    }

    async createDonation(payload: CreateDonationInput): Promise<Donation> {
        const uniqueCode = Math.floor(Math.random() * 1000);

        const amountNum =
            typeof payload.amount === "string"
                ? parseFloat(payload.amount)
                : payload.amount;

        const totalPaid = amountNum + uniqueCode;

        // Validasi: Jika tidak login (tidak ada donorId), maka email dan nama wajib ada
        if (!payload.donorId && (!payload.guestName || !payload.guestEmail)) {
            throw new Error("Untuk donasi tanpa akun, Nama dan Email wajib diisi");
        }

        // Susun payload dasar tanpa relasi 'donor' terlebih dahulu
        const donationData: Prisma.DonationCreateInput = {
            amount: new Prisma.Decimal(amountNum),
            uniqueCode,
            totalPaid: new Prisma.Decimal(totalPaid),
            orderId: `INV-${Date.now()}`,
            status: "PENDING",
            isAnonymous: payload.isAnonymous ?? false,
            donorMessage: payload.donorMessage,
            paymentMethod: payload.paymentMethod,
            paymentProof: payload.paymentProof,
            
            // Masukkan data guest
            guestName: payload.guestName,
            guestEmail: payload.guestEmail,
            guestPhone: payload.guestPhone,

            campaign: {
                connect: { id: payload.campaignId },
            },
        };

        // Jika user login (donorId ada), tambahkan relasi ke tabel User
        if (payload.donorId) {
            donationData.donor = {
                connect: { id: payload.donorId },
            };
        }

        const donation = await this.donationRepo.create(donationData);

        // Kirim email notification untuk guest donors
        if (!payload.donorId && payload.guestEmail) {
            try {
                const emailHtml = this.generateGuestDonationEmailHtml({
                    guestName: payload.guestName || "Donatur",
                    orderId: donation.orderId,
                    amount: amountNum,
                    uniqueCode: uniqueCode,
                    totalPaid: totalPaid,
                    campaignTitle: (donation as any).campaign?.title || "Campaign",
                    baseUrl: env.FRONTEND_URL,
                });

                await sendEmail({
                    to: payload.guestEmail,
                    subject: "Konfirmasi Donasi - Terima Kasih Atas Kebaikan Anda",
                    html: emailHtml,
                });
            } catch (error) {
                // Log error tapi jangan gagalkan donation creation
                console.error("Failed to send guest donation email:", error);
            }
        }

        return donation;
    }

    async getDonationDetail(id: string): Promise<Donation> {
        const donation = await this.donationRepo.findById(id);
        if (!donation) throw new Error("Donasi tidak ditemukan");
        return donation;
    }

    async updateDonation(id: string, payload: UpdateDonationInput): Promise<Donation> {
        const existing = await this.donationRepo.findById(id);
        if (!existing) throw new Error("Donasi tidak ditemukan");

        if (existing.status === 'PAID' && payload.status === 'PENDING') {
            throw new Error("Tidak bisa mengubah donasi yang sudah lunas menjadi pending");
        }
        if (payload.status === 'PAID' && !existing.paidAt) {
            payload.paidAt = new Date();
        }

        return await this.donationRepo.update(id, payload);
    }

    async deleteDonation(id: string): Promise<void> {
        const existing = await this.donationRepo.findById(id);
        if (!existing) throw new Error("Donasi tidak ditemukan");

        if (existing.status === 'PAID') {
            throw new Error("Donasi yang sudah lunas tidak dapat dihapus");
        }

        await this.donationRepo.delete(id);
    }

    /**
     * Link guest donations to user account when they register/login
     * This method updates all donations with matching guestEmail and null donorId
     */
    async linkGuestDonationsToUser(userId: string, email: string): Promise<number> {
        return await this.donationRepo.linkGuestDonationsToUser(userId, email);
    }

    private generateGuestDonationEmailHtml(data: {
        guestName: string;
        orderId: string;
        amount: number;
        uniqueCode: number;
        totalPaid: number;
        campaignTitle: string;
        baseUrl: string;
    }): string {
        const rupiah = (value: number) =>
            new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                minimumFractionDigits: 0,
            }).format(value);

        return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e1e1e1; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #3b82f6; color: white; padding: 20px; text-align: center;">
          <h2 style="margin: 0;">Terima Kasih Atas Donasi Anda!</h2>
        </div>
        <div style="padding: 30px; background-color: #ffffff;">
          <p style="font-size: 16px; color: #333; margin-bottom: 20px;">Halo <strong>${data.guestName}</strong>,</p>
          <p style="font-size: 16px; color: #333; margin-bottom: 20px;">
            Terima kasih telah berdonasi untuk kampanye <strong>${data.campaignTitle}</strong>. 
            Donasi Anda sangat berarti bagi mereka yang membutuhkan.
          </p>
          
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #1f2937; font-size: 18px;">Detail Donasi</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Nomor Order:</td>
                <td style="padding: 8px 0; color: #1f2937; font-size: 14px; font-weight: bold; text-align: right;">${data.orderId}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Jumlah Donasi:</td>
                <td style="padding: 8px 0; color: #1f2937; font-size: 14px; font-weight: bold; text-align: right;">${rupiah(data.amount)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Kode Unik:</td>
                <td style="padding: 8px 0; color: #1f2937; font-size: 14px; font-weight: bold; text-align: right;">${data.uniqueCode}</td>
              </tr>
              <tr style="border-top: 2px solid #e5e7eb;">
                <td style="padding: 12px 0; color: #1f2937; font-size: 16px; font-weight: bold;">Total Pembayaran:</td>
                <td style="padding: 12px 0; color: #3b82f6; font-size: 18px; font-weight: bold; text-align: right;">${rupiah(data.totalPaid)}</td>
              </tr>
            </table>
          </div>

          <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 0; font-size: 14px; color: #92400e;">
              <strong>Catatan Penting:</strong> Silakan transfer sesuai dengan total pembayaran di atas termasuk kode unik. 
              Setelah transfer, donasi Anda akan diverifikasi dan dana akan disalurkan ke kampanye.
            </p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.baseUrl}/donation/success?guest=true" 
               style="display: inline-block; background-color: #3b82f6; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">
              Lihat Detail Donasi
            </a>
          </div>

          <p style="font-size: 14px; color: #6b7280; margin-top: 30px; border-top: 1px solid #e5e7eb; padding-top: 20px;">
            <strong>Tips:</strong> Daftarkan akun Anda untuk melacak riwayat donasi dan mendapatkan notifikasi perkembangan kampanye. 
            Jika Anda mendaftar dengan email yang sama, donasi ini akan otomatis terhubung ke akun Anda.
          </p>
        </div>
        <div style="background-color: #f9fafb; padding: 15px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e1e1e1;">
          <p style="margin: 0;">&copy; ${new Date().getFullYear()} Fundraising Platform. Semua hak dilindungi.</p>
          <p style="margin: 5px 0 0 0;">Email ini dikirim otomatis, mohon tidak membalas email ini.</p>
        </div>
      </div>
    `;
    }
}
