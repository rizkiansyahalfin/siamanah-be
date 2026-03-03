// src/modules/campaign/campaign.service.ts
import {
    CampaignFilterDto,
    CampaignRepository,
    CreateCampaignDto,
    CreateCampaignUpdateDto,
    UpdateCampaignDto,
    ArchiveFilterDto
} from "./campaign.repo";
import { CampaignStatus, Prisma } from "@prisma/client";
import slugify from "slugify";
import { analyzeContentQuality } from "../../utils/campaignValidator";

export class CampaignService {
    constructor(private campaignRepo: CampaignRepository) { }

    // ==============================
    // CREATE CAMPAIGN
    // ==============================
    async createCampaign(userId: string, userRole: string | undefined, data: CreateCampaignDto) {

        // 🔎 VALIDATION
        if (!data.title) {
            throw new Error("Title is required");
        }

        if (!data.categoryId) {
            throw new Error("Category is required");
        }

        if (!data.targetAmount) {
            throw new Error("Target amount is required");
        }

        if (!data.endDate) {
            throw new Error("End date is required");
        }

        const parsedDate = new Date(data.endDate);
        if (isNaN(parsedDate.getTime())) {
            throw new Error("Invalid endDate format");
        }

        // 🔗 SLUG GENERATION
        let slug = slugify(data.title, { lower: true, strict: true });

        const existingSlug = await this.campaignRepo.findBySlug(slug);
        if (existingSlug) {
            slug = `${slug}-${Date.now()}`;
        }

        // 📦 BUILD DATA
        const campaignData: Prisma.CampaignCreateInput = {
            title: data.title,
            slug,
            description: data.description,
            shortDescription: data.shortDescription,
            category: {
                connect: { id: data.categoryId },
            },
            targetAmount: new Prisma.Decimal(data.targetAmount),
            endDate: parsedDate,
            imageUrl: data.imageUrl || null,
            imageId: data.imageId || null,
            gallery: data.gallery || [],
            status: (userRole === 'ADMIN' || userRole === 'SUPERADMIN') ? 'ACTIVE' : 'PENDING_REVIEW',
            approvedAt: (userRole === 'ADMIN' || userRole === 'SUPERADMIN') ? new Date() : null,
            approvedBy: (userRole === 'ADMIN' || userRole === 'SUPERADMIN') ? userId : null,
            fundraiser: {
                connect: { id: userId },
            },
        };

        return await this.campaignRepo.create(campaignData);
    }

    // ==============================
    // GET ALL CAMPAIGNS
    // ==============================
    async getAllCampaigns(filter: CampaignFilterDto) {

        const page = Number(filter.page) || 1;
        const limit = Number(filter.limit) || 10;
        const skip = (page - 1) * limit;

        const where: Prisma.CampaignWhereInput = {};

        if (filter.search) {
            where.OR = [
                { title: { contains: filter.search, mode: "insensitive" } },
                { description: { contains: filter.search, mode: "insensitive" } },
            ];
        }

        if (filter.categoryId) {
            where.categoryId = filter.categoryId;
        }

        if (filter.status) {
            where.status = filter.status;
        } else {
            where.status = 'ACTIVE';
        }

        if (filter.fundraiserId) {
            where.fundraiserId = filter.fundraiserId;
        }

        const { campaigns, total } =
            await this.campaignRepo.findAll(skip, limit, where);

        return {
            data: campaigns,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    // ==============================
    // GET DETAIL
    // ==============================
   async getCampaignDetail(identifier: string) {
    const campaign =
        await this.campaignRepo.findByIdOrSlug(identifier);

    if (!campaign) {
        throw new Error("Campaign not found");
    }

    const now = new Date();

    // AUTO ARCHIVE IF EXPIRED
    if (
        campaign.status === CampaignStatus.ACTIVE &&
        campaign.endDate < now
    ) {
        await this.campaignRepo.archiveCampaign(
            campaign.id,
            "Campaign expired automatically"
        );

        campaign.status = CampaignStatus.ARCHIVED;
    }

    let similarCampaigns: any[] = [];

    if (campaign.status === CampaignStatus.ARCHIVED) {
        similarCampaigns =
            await this.campaignRepo.findSimilar(
                campaign.categoryId,
                campaign.id
            );
    }

    return {
        ...campaign,
        isArchived: campaign.status === CampaignStatus.ARCHIVED,
        similarCampaigns,
    };
}

    // ==============================
    // UPDATE CAMPAIGN
    // ==============================
    async updateCampaign(
        id: string,
        userId: string,
        data: UpdateCampaignDto
    ) {

        const existingCampaign =
            await this.campaignRepo.findByIdOrSlug(id);

        if (!existingCampaign) {
            throw new Error("Campaign not found");
        }

        if (existingCampaign.fundraiserId !== userId) {
            throw new Error("Forbidden: You are not the owner of this campaign");
        }


        const updateData: Prisma.CampaignUpdateInput = {};

        // 🔁 TITLE + SLUG
        if (data.title) {
            updateData.title = data.title;
            updateData.slug =
                slugify(data.title, { lower: true, strict: true }) +
                `-${Date.now()}`;
        }

        if (data.description !== undefined) {
            updateData.description = data.description;
        }

        if (data.shortDescription !== undefined) {
            updateData.shortDescription = data.shortDescription;
        }

        if (data.targetAmount) {
            updateData.targetAmount =
                new Prisma.Decimal(data.targetAmount);
        }

        if (data.endDate) {
            const parsedDate = new Date(data.endDate);
            if (isNaN(parsedDate.getTime())) {
                throw new Error("Invalid endDate format");
            }
            updateData.endDate = parsedDate;
        }

        if (data.categoryId) {
            updateData.category = {
                connect: { id: data.categoryId },
            };
        }

        if (data.imageUrl !== undefined) {
            updateData.imageUrl = data.imageUrl;
        }

        if (data.imageId !== undefined) {
            updateData.imageId = data.imageId;
        }

        if (data.gallery !== undefined) {
            updateData.gallery = data.gallery;
        }

        if (data.status !== undefined) {
            updateData.status = data.status;
        }

        return await this.campaignRepo.update(id, updateData);
    }

    // ==============================
    // DELETE (SOFT DELETE)
    // ==============================
    async deleteCampaign(id: string, userId: string) {

        const existingCampaign =
            await this.campaignRepo.findByIdOrSlug(id);

        if (!existingCampaign) {
            throw new Error("Campaign not found");
        }

        if (existingCampaign.fundraiserId !== userId) {
            throw new Error("Forbidden: You are not the owner of this campaign");
        }

        return await this.campaignRepo.softDelete(id);
    }

    // ==============================
    // ADD CAMPAIGN UPDATE
    // ==============================
    async addCampaignUpdate(
        id: string,
        userId: string,
        data: CreateCampaignUpdateDto
    ) {

        const existingCampaign =
            await this.campaignRepo.findByIdOrSlug(id);

        if (!existingCampaign ||
            existingCampaign.fundraiserId !== userId) {
            throw new Error("Campaign not found or Access denied");
        }

        return await this.campaignRepo.createUpdate(id, data);
    }

    // ==============================
    // DASHBOARD STATS
    // ==============================
    async getDashboardStats() {

        const {
            total,
            active,
            finished,
            aggregations
        } = await this.campaignRepo.getStats();

        return {
            campaigns: {
                total,
                active,
                finished
            },
            donations: {
                totalAmount:
                    Number(aggregations._sum.currentAmount) || 0,
                totalDonors:
                    aggregations._sum.donorCount || 0
            }
        };
    }

    async approveCampaign(id: string, adminId: string) {
        const campaign = await this.campaignRepo.findById(id);

        if (!campaign) {
            throw new Error("Campaign tidak ditemukan");
        }

        if (campaign.status !== CampaignStatus.PENDING_REVIEW) {
            throw new Error("Campaign tidak dalam status review");
        }

        return this.campaignRepo.updateStatus(
            id,
            CampaignStatus.ACTIVE,
            adminId
        );
    }

    async rejectCampaign(
        id: string,
        reason: string,
        adminId: string
    ) {
        const campaign = await this.campaignRepo.findById(id);

        if (!campaign) {
            throw new Error("Campaign not found");
        }

        if (campaign.status !== CampaignStatus.PENDING_REVIEW) {
            throw new Error("Campaign is not in review state");
        }

        if (!reason || reason.trim().length < 5) {
            throw new Error("Reject reason is required");
        }

        return this.campaignRepo.reject(id, reason, adminId);
    }

    // ==============================
// MANUAL ARCHIVE (ADMIN)
// ==============================
async archiveCampaign(id: string, reason: string) {
    const campaign = await this.campaignRepo.findById(id);

    if (!campaign) {
        throw new Error("Campaign not found");
    }

    if (campaign.status === CampaignStatus.ARCHIVED) {
        throw new Error("Campaign already archived");
    }

    return await this.campaignRepo.archiveCampaign(
        id,
        reason || "Archived by admin"
    );
}

    async getCampaignQuality(id: string) {
        const campaign = await this.campaignRepo.findByIdOrSlug(id);
        if (!campaign) {
            throw new Error("Campaign not found");
        }

        return analyzeContentQuality(
            campaign.title,
            campaign.description,
            (campaign as any).category?.name
        );
    }
}
