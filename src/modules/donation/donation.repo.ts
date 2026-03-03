// repositories/donation.repository.ts
import { PrismaClient, PaymentStatus, Donation, Prisma } from '@prisma/client';

export interface CreateDonationInput {
    amount: number | string; // Bisa berupa string dari input form, lalu diparsing
    campaignId: string;
    donorId?: string | null;
    isAnonymous?: boolean;
    donorMessage?: string;
    paymentMethod?: string;
    paymentProof?: string;
    guestName?: string;
    guestEmail?: string;
    guestPhone?: string;
}

export interface DonationFilter {
    status?: PaymentStatus;
    campaignId?: string;
    donorId?: string;
}

export interface UpdateDonationInput {
    status?: PaymentStatus;
    paymentProof?: string;
    paymentMethod?: string;
    donorMessage?: string;
    paidAt?: Date;
}

export interface IDonationRepository {
    findAll(filters: DonationFilter): Promise<Donation[]>;
    findByDonorId(donorId: string): Promise<Donation[]>;
    findById(id: string): Promise<Donation | null>;
    create(data: Prisma.DonationCreateInput): Promise<Donation>;
    update(id: string, data: UpdateDonationInput): Promise<Donation>;
    linkGuestDonationsToUser(userId: string, email: string): Promise<number>;
}

export class DonationRepository implements IDonationRepository {
    constructor(private prisma: PrismaClient) { }

    async findAll(filters: DonationFilter): Promise<Donation[]> {
        return this.prisma.donation.findMany({
            where: filters,
            include: { campaign: true, donor: true },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findByDonorId(donorId: string): Promise<Donation[]> {
        return this.prisma.donation.findMany({
            where: { donorId },
            include: { campaign: true },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findById(id: string): Promise<Donation | null> {
        return this.prisma.donation.findUnique({
            where: { id },
            include: { campaign: true, donor: true },
        });
    }

    async create(data: Prisma.DonationCreateInput): Promise<Donation> {
        return this.prisma.donation.create({
            data,
            include: { campaign: true },
        });
    }

    async update(id: string, data: Partial<Donation>): Promise<Donation> {
        return this.prisma.donation.update({
            where: { id },
            data,
            include: { campaign: true }
        });
    }

    async delete(id: string): Promise<Donation> {
        return this.prisma.donation.delete({
            where: { id }
        });
    }

    /**
     * Link guest donations to user account by matching guestEmail
     * Only links donations where donorId is null to avoid overwriting existing links
     * Returns the number of donations linked
     */
    async linkGuestDonationsToUser(userId: string, email: string): Promise<number> {
        const result = await this.prisma.donation.updateMany({
            where: {
                guestEmail: email,
                donorId: null, // Only link donations that haven't been linked yet
            },
            data: {
                donorId: userId,
            },
        });

        return result.count;
    }
}
