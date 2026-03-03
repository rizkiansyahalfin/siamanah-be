// controllers/donation.controller.ts
import { Request, Response } from 'express';
import { DonationService } from './donation.service';
import { successResponse } from '../../utils/response';
import { PaymentStatus } from '@prisma/client';

export class DonationController {
    constructor(private donationService: DonationService) { }
    
    getPaymentMethods = async (_req: Request, res: Response) => {
        const methods = this.donationService.getPaymentMethods();
        successResponse(res, "Payment methods retrieved successfully", methods);
    };

    getAll = async (req: Request, res: Response) => {
        const status = req.query.status as PaymentStatus;
        const donations = await this.donationService.getAllDonations({ status });

        successResponse(res, "Donations retrieved successfully", donations);
    }

    getMyDonations = async (req: Request, res: Response) => {
        const userId = (req as any).user?.id; // Casting req karena user biasanya disuntik middleware auth
        if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" });

        const donations = await this.donationService.getUserDonations(userId);
        successResponse(res, "Donations retrieved successfully", donations);
    }

    create = async (req: Request, res: Response) => {
            const userId = (req as any).user?.id;
            const rawData = req.body;

            const donationData = {
                amount: rawData.amount,
                campaignId: rawData.campaignId,
                donorId: userId || null,
                // Mengakomodasi boolean atau string 'true' jika data dikirim via FormData
                isAnonymous: rawData.isAnonymous === 'true' || rawData.isAnonymous === true,
                donorMessage: rawData.donorMessage,
                paymentMethod: rawData.paymentMethod,
                
                // --- Tangkap field guest dari request body ---
                guestName: rawData.guestName,
                guestEmail: rawData.guestEmail,
                guestPhone: rawData.guestPhone,
            };

            const donation = await this.donationService.createDonation(donationData);
            successResponse(res, "Donation created successfully", donation);
    };

    getDetail = async (req: Request, res: Response) => {
        const { id } = req.params;
        const donation = await this.donationService.getDonationDetail(String(id));

        successResponse(res, "Donation retrieved successfully", donation);
    };

    update = async (req: Request, res: Response) => {
        const { id } = req.params;
        const updatedDonation = await this.donationService.updateDonation(String(id), req.body);

        successResponse(res, "Donation updated successfully", updatedDonation);
    }

    delete = async (req: Request, res: Response) => {
        const { id } = req.params;
        await this.donationService.deleteDonation(String(id));

        successResponse(res, "Donation deleted successfully");
    }
};
