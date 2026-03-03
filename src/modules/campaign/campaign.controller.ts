// src/modules/campaign/campaign.controller.ts
import { Request, Response } from "express";
import { CampaignService } from "./campaign.service";
import { successResponse } from "../../utils/response";
import {
    generateCampaignSchema,
    generateBreadcrumbSchema,
    generateMetaTags,
} from "../../utils/schemaGenerator";
import { env } from "../../config/env";

export class CampaignController {
    constructor(private campaignService: CampaignService) { }

    getAll = async (req: Request, res: Response) => {
        const queryParams = req.query as any;
        const result = await this.campaignService.getAllCampaigns({
            ...queryParams,
            fundraiserId: queryParams.fundraiserId
        });
        successResponse(res, "Campaigns retrieved successfully", result);
    };

    create = async (req: Request, res: Response) => {
        const userId = req.user?.id;
        const userRole = req.user?.role;
        if (!userId) throw new Error("Unauthorized");

        const file = req.file;
        const rawData = req.body;

        const campaignData = {
            title: rawData.title,
            description: rawData.description,
            shortDescription: rawData.shortDescription,
            categoryId: rawData.categoryId,
            targetAmount: Number(rawData.targetAmount),
            endDate: rawData.endDate,
            gallery: rawData.gallery ? JSON.parse(rawData.gallery) : [],
        };

        if (file) {
            Object.assign(campaignData, {
                imageUrl: file.path,
                imageId: file.filename,
            });
        }

        const campaign = await this.campaignService.createCampaign(
            userId,
            userRole,
            campaignData
        );

        successResponse(res, "Campaign created successfully", campaign);
    };

    getDetail = async (req: Request, res: Response) => {
        const { id } = req.params;
        const campaign = await this.campaignService.getCampaignDetail(String(id));

        const baseUrl = env.FRONTEND_URL;

        const schema = generateCampaignSchema({
            id: campaign.id,
            slug: campaign.slug,
            title: campaign.title,
            description: campaign.description,
            imageUrl: campaign.imageUrl,
            targetAmount: Number(campaign.targetAmount),
            currentAmount: Number(campaign.currentAmount),
            createdAt: campaign.createdAt,
            fundraiserName: "Fundraising Platform",
            baseUrl,
        });

        const breadcrumb = generateBreadcrumbSchema([
            { name: "Home", url: baseUrl },
            { name: "Campaigns", url: `${baseUrl}/campaigns` },
            {
                name: campaign.title,
                url: `${baseUrl}/campaigns/${campaign.slug}`,
            },
        ]);

        const meta = generateMetaTags({
            title: campaign.title,
            description: campaign.description,
            url: `${baseUrl}/campaigns/${campaign.slug}`,
            imageUrl: campaign.imageUrl,
            type: "article",
        });

        successResponse(res, "Campaign retrieved successfully", {
            campaign,
            seo: {
                schema,
                breadcrumb,
                meta,
            },
        });
    };

    // TAMBAHKAN METHOD INI
    update = async (req: Request, res: Response) => {
        const { id } = req.params;
        const userId = (req as any).user?.id;

        const updatedCampaign = await this.campaignService.updateCampaign(
            String(id),
            userId,
            req.body
        );

        successResponse(res, "Campaign updated successfully", updatedCampaign);
    };

    // TAMBAHKAN METHOD INI
    delete = async (req: Request, res: Response) => {
        const { id } = req.params;
        const userId = (req as any).user?.id;

        await this.campaignService.deleteCampaign(String(id), userId);

        successResponse(res, "Campaign deleted successfully (archived)");
    };

    validateSchema = async (req: Request, res: Response) => {
        const { id } = req.params;
        const campaign = await this.campaignService.getCampaignDetail(String(id));

        const baseUrl = env.FRONTEND_URL;

        const schema = generateCampaignSchema({
            id: campaign.id,
            slug: campaign.slug,
            title: campaign.title,
            description: campaign.description,
            imageUrl: campaign.imageUrl,
            targetAmount: Number(campaign.targetAmount),
            currentAmount: Number(campaign.currentAmount),
            createdAt: campaign.createdAt,
            fundraiserName: "Fundraising Platform",
            baseUrl,
        });

        const meta = generateMetaTags({
            title: campaign.title,
            description: campaign.description,
            url: `${baseUrl}/campaigns/${campaign.slug}`,
            imageUrl: campaign.imageUrl,
            type: "article",
        });

        res.json({
            schema,
            meta,
        });
    };

    getQualityScore = async (req: Request, res: Response) => {
        const { id } = req.params;
        const quality = await this.campaignService.getCampaignQuality(String(id));
        successResponse(res, "Campaign quality analyzed successfully", quality);
    };

    getStats = async (req: Request, res: Response) => {
        const stats = await this.campaignService.getDashboardStats();
        successResponse(res, "Statistics retrieved successfully", stats);
    };

    approveCampaign = async (req: Request, res: Response) => {
        const { id } = req.params;
        const updated = await this.campaignService.approveCampaign(String(id), req.user?.id as string);
        successResponse(res, "Campaign approved successfully", updated);
    };

    rejectCampaign = async (
        req: Request,
        res: Response
    ) => {
        const { id } = req.params;
        const { reason } = req.body;

        const adminId = req.user?.id;

        const result = await this.campaignService.rejectCampaign(
            String(id),
            reason,
            adminId as string
        );

        successResponse(res, "Campaign rejected successfully", result);
    };

    archiveCampaign = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { reason } = req.body;

    const result =
        await this.campaignService.archiveCampaign(
            String(id),
            reason
        );

    successResponse(
        res,
        "Campaign archived successfully",
        result
    );
};

}
