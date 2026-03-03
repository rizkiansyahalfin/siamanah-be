import PrismaInstance from "../database";
import {
    buildOptimizedImageMetadata,
    extractPublicIdFromCloudinaryUrl,
} from "../utils/imageOptimizer";

const optimizeCampaignImages = async () => {
    const campaigns = await PrismaInstance.campaign.findMany({
        where: {
            imageUrl: {
                not: null,
            },
        },
        select: {
            id: true,
            imageUrl: true,
            imageId: true,
        },
    });

    let updated = 0;

    for (const campaign of campaigns) {
        const currentUrl = campaign.imageUrl;
        if (!currentUrl) continue;

        const publicId =
            campaign.imageId || extractPublicIdFromCloudinaryUrl(currentUrl);
        if (!publicId) continue;

        const optimized = buildOptimizedImageMetadata(publicId);
        if (currentUrl === optimized.src && campaign.imageId === publicId) continue;

        await PrismaInstance.campaign.update({
            where: { id: campaign.id },
            data: {
                imageUrl: optimized.src,
                imageId: publicId,
            },
        });

        updated += 1;
    }

    return {
        scanned: campaigns.length,
        updated,
    };
};

const optimizeUserAvatars = async () => {
    const users = await PrismaInstance.user.findMany({
        where: {
            avatarUrl: {
                not: null,
            },
        },
        select: {
            id: true,
            avatarUrl: true,
        },
    });

    let updated = 0;

    for (const user of users) {
        const currentUrl = user.avatarUrl;
        if (!currentUrl) continue;

        const publicId = extractPublicIdFromCloudinaryUrl(currentUrl);
        if (!publicId) continue;

        const optimized = buildOptimizedImageMetadata(publicId);
        if (currentUrl === optimized.src) continue;

        await PrismaInstance.user.update({
            where: { id: user.id },
            data: {
                avatarUrl: optimized.src,
            },
        });

        updated += 1;
    }

    return {
        scanned: users.length,
        updated,
    };
};

const run = async () => {
    console.log("Starting image optimization migration...");

    const [campaignResult, userResult] = await Promise.all([
        optimizeCampaignImages(),
        optimizeUserAvatars(),
    ]);

    console.log("Campaign images:", campaignResult);
    console.log("User avatars:", userResult);
    console.log("Image optimization migration completed.");
};

run()
    .catch((error) => {
        console.error("Image optimization migration failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await PrismaInstance.$disconnect();
    });
