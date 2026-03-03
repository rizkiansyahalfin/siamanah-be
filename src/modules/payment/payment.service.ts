import MidtransRepository from './midtrans.service';
import { PaymentRepository, CreateDonationDTO, MidtransWebhookPayload } from './payment.repo';
import { PaymentStatus } from '@prisma/client';
import crypto from 'crypto';
import config from '../../utils/env';
import { sendEmail } from '../../utils/apiKey';

// Interface untuk payload yang masuk dari Controller
export interface ProcessDonationPayload {
    amount: number;
    campaignId: string;
    isAnonymous?: boolean;
    donorName?: string;
    email?: string;
    donorMessage?: string;
    // Guest donor information (untuk donasi tanpa akun)
    guestName?: string;
    guestEmail?: string;
    guestPhone?: string;
}

export class PaymentService {
    constructor(private paymentRepo: PaymentRepository) { }

    async processDonation(payload: ProcessDonationPayload, userId?: string) {
        // 1. Generate Kalkulasi & ID
        const uniqueCode = Math.floor(Math.random() * 999); // 3 digit unik
        const totalPaid = payload.amount + uniqueCode;
        const orderId = `DON-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        // 2. Siapkan data untuk dimasukkan ke Database (sesuai DTO di repo kamu)
        const dbPayload: CreateDonationDTO = {
            orderId,
            amount: payload.amount,
            uniqueCode,
            totalPaid,
            campaignId: payload.campaignId,
            isAnonymous: payload.isAnonymous,
            donorMessage: payload.donorMessage,
            donorId: userId,
            // Guest info hanya diisi jika user belum login
            guestName: !userId ? (payload.guestName || payload.donorName) : undefined,
            guestEmail: !userId ? (payload.guestEmail || payload.email) : undefined,
            guestPhone: !userId ? payload.guestPhone : undefined,
        };

        // 3. Simpan ke Database (Donation & Payment PENDING)
        const { donation, payment } = await this.paymentRepo.createDonationRecord(dbPayload);

        // 4. Tentukan nama donatur untuk dikirim ke Midtrans
        const usernameForMidtrans = payload.isAnonymous
            ? 'Hamba Allah'
            : (payload.donorName || payload.guestName || 'Anonim');

        // 5. Minta Snap Token ke Midtrans menggunakan MidtransRepository
        const snapToken = await MidtransRepository.createSnapToken({
            orderId: orderId,
            amount: totalPaid,
            username: usernameForMidtrans,
            email: payload.email || payload.guestEmail,
        });

        // 6. Update token di tabel Payment agar bisa dipanggil ulang jika user close pop-up
        await this.paymentRepo.updatePaymentToken(payment.id, snapToken);

        // 7. Kembalikan data yang dibutuhkan Frontend
        return {
            donationId: donation.id,
            paymentId: payment.id,
            orderId,
            totalPaid,
            snapToken,
        };
    }

    async processWebhook(payload: MidtransWebhookPayload) {
        const {
            order_id,
            status_code,
            gross_amount,
            signature_key,
            transaction_status,
            fraud_status,
            payment_type
        } = payload;

        // 1. Validasi Keamanan (Signature Key Verification)
        const serverKey = config.MIDTRANS_SERVER_KEY;
        const hashData = `${order_id}${status_code}${gross_amount}${serverKey}`;
        const expectedSignature = crypto.createHash('sha512').update(hashData).digest('hex');

        if (expectedSignature !== signature_key) {
            throw new Error('Invalid Signature Key! Request ditolak.');
        }

        // 2. Idempotency Guard: skip if payment is already in terminal state
        const existingPayment = await this.paymentRepo.findByOrderId(order_id);
        if (existingPayment && ['PAID', 'REFUNDED'].includes(existingPayment.status)) {
            return { orderId: order_id, status: existingPayment.status, skipped: true };
        }

        // 2. Mapping Status Midtrans ke Status Database (Gunakan Enum Prisma)
        let finalStatus: PaymentStatus = PaymentStatus.PENDING;

        if (transaction_status === 'capture') {
            if (fraud_status === 'accept') {
                finalStatus = PaymentStatus.PAID; // Kartu kredit berhasil
            }
        } else if (transaction_status === 'settlement') {
            finalStatus = PaymentStatus.PAID; // Uang sudah masuk (QRIS, VA, e-Wallet)
        } else if (transaction_status === 'cancel' || transaction_status === 'deny') {
            finalStatus = PaymentStatus.FAILED;
        } else if (transaction_status === 'expire') {
            finalStatus = PaymentStatus.EXPIRED;
        } else if (transaction_status === 'pending') {
            finalStatus = PaymentStatus.PENDING;
        }

        // 3. Update Database via Repository
        await this.paymentRepo.updatePaymentStatus(order_id, finalStatus, payment_type);

        // 4. Kirim email konfirmasi untuk guest donor ketika pembayaran sudah PAID
        if (finalStatus === PaymentStatus.PAID) {
            try {
                await this.sendGuestPaidEmail(order_id);
            } catch (error) {
                console.error('Failed to send guest paid email:', error);
            }
        }

        return { orderId: order_id, status: finalStatus };
    }

    async getPaymentStatus(orderId: string) {
        // 1. Ambil data payment beserta donasinya sekaligus dari Repo
        const payment = await this.paymentRepo.findPaymentWithDonation(orderId);

        // 2. Validasi jika data tidak ada
        if (!payment) {
            throw new Error('Transaksi pembayaran tidak ditemukan');
        }

        const donation = payment.donation;

        if (!donation) {
            throw new Error('Data donasi terkait tidak ditemukan');
        }

        // 3. Kembalikan data yang relevan dengan project donasi kamu
        return {
            orderId: payment.orderId,
            paymentStatus: payment.status,
            donationStatus: donation.status,
            amount: donation.amount,
            totalPaid: donation.totalPaid,
            paymentType: payment.paymentType,
            paidAt: donation.paidAt,
        };
    }

    /**
     * Kirim email receipt sederhana ke guest donor ketika pembayaran sudah PAID.
     * Hanya akan mengirim jika donation.guestEmail terisi dan donor belum punya akun.
     */
    private async sendGuestPaidEmail(orderId: string) {
        const payment = await this.paymentRepo.findPaymentWithDonation(orderId);
        if (!payment || !payment.donation) return;

        const donation = payment.donation as any;

        if (!donation.guestEmail) {
            return;
        }

        if (donation.status !== PaymentStatus.PAID) {
            return;
        }

        const rupiah = (value: any) =>
            new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0,
            }).format(Number(value) || 0);

        const subject = 'Terima Kasih, Donasi Anda Telah Kami Terima';

        const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Terima kasih, ${donation.guestName || 'Donatur'}!</h2>
          <p>Donasi Anda telah <strong>berhasil kami terima</strong>.</p>
          <div style="margin:16px 0; padding:12px 16px; background:#f3f4f6; border-radius:8px;">
            <p><strong>Nomor Order:</strong> ${donation.orderId}</p>
            <p><strong>Jumlah Donasi:</strong> ${rupiah(donation.amount)}</p>
            <p><strong>Total Dibayar:</strong> ${rupiah(donation.totalPaid)}</p>
          </div>
          <p>Terima kasih telah menjadi bagian dari kebaikan ini.</p>
        </div>
      `;

        await sendEmail({
            to: donation.guestEmail,
            subject,
            html,
        });
    }
}
