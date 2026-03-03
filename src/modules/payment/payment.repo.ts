import { PrismaClient, Payment, PaymentStatus } from '@prisma/client';

export interface CreateDonationDTO {
    orderId: string;
    amount: number;
    uniqueCode: number;
    totalPaid: number;
    isAnonymous?: boolean;
    donorMessage?: string;
    campaignId: string;
    donorId?: string;
    // Guest donor fields (for donations without account)
    guestName?: string;
    guestEmail?: string;
    guestPhone?: string;
}

export interface MidtransWebhookPayload {
    order_id: string;
    status_code: string;
    gross_amount: string;
    signature_key: string;
    transaction_status: string;
    fraud_status?: string;
    payment_type: string;
}

export class PaymentRepository {
    constructor(private prisma: PrismaClient) { }

    async findByOrderId(orderId: string) {
        return this.prisma.payment.findUnique({
            where: { orderId },
        });
    }
    // Membuat record Donation dan Payment sekaligus
    async createDonationRecord(data: CreateDonationDTO) {
        return await this.prisma.$transaction(async (tx) => {
            const donation = await tx.donation.create({
                data: {
                    orderId: data.orderId,
                    amount: data.amount,
                    uniqueCode: data.uniqueCode,
                    totalPaid: data.totalPaid,
                    isAnonymous: data.isAnonymous || false,
                    donorMessage: data.donorMessage,
                    campaignId: data.campaignId,
                    donorId: data.donorId,
                    status: 'PENDING',
                    // Guest donor information
                    guestName: data.guestName,
                    guestEmail: data.guestEmail,
                    guestPhone: data.guestPhone,
                },
            });

            const payment = await tx.payment.create({
                data: {
                    donationId: donation.id,
                    orderId: data.orderId,
                    amount: data.totalPaid,
                    status: 'PENDING',
                    gateway: 'MIDTRANS',
                },
            });

            return { donation, payment };
        });
    }

    // Menyimpan snap token dari Midtrans ke tabel Payment
    async updatePaymentToken(paymentId: string, snapToken: string) {
        return await this.prisma.payment.update({
            where: { id: paymentId },
            data: { snapToken }
        });
    }

    async findPaymentWithDonation(orderId: string) {
        return await this.prisma.payment.findUnique({
            where: { orderId },
            include: {
                donation: true
            }
        });
    }

    async updatePaymentStatus(orderId: string, status: PaymentStatus, paymentType?: string) {
        return await this.prisma.$transaction(async (tx) => {
            // 1. Update tabel Payment
            const payment = await tx.payment.update({
                where: { orderId },
                data: {
                    status: status,
                    paymentType: paymentType,
                    updatedAt: new Date()
                }
            });

            // 2. Update tabel Donation (Induknya)
            await tx.donation.update({
                where: { id: payment.donationId },
                data: {
                    status: status,
                    paymentMethod: paymentType,
                    paidAt: status === PaymentStatus.PAID ? new Date() : null, // Catat waktu lunas
                    updatedAt: new Date()
                }
            });

            return payment;
        });
    }
};
