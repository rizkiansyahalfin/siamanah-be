// src/utils/schemaGenerator.ts

export interface CampaignSchemaInput {
    id: string;
    slug: string;
    title: string;
    description: string;
    imageUrl?: string | null;
    targetAmount: number;
    currentAmount: number;
    createdAt: Date;
    fundraiserName?: string;
    baseUrl: string;
}

export interface MetaTagsInput {
    title: string;
    description: string;
    url: string;
    imageUrl?: string | null;
    type?: "website" | "article";
}

export const generateCampaignSchema = (data: CampaignSchemaInput) => {
    const fundedPercentage =
        data.targetAmount > 0
            ? Math.round((data.currentAmount / data.targetAmount) * 100)
            : 0;

    return {
        "@context": "https://schema.org",
        "@type": "Charity",
        name: data.title,
        description: data.description,
        image: data.imageUrl || undefined,
        url: `${data.baseUrl}/campaigns/${data.slug}`,
        identifier: data.id,
        dateCreated: data.createdAt,
        provider: {
            "@type": "Organization",
            name: data.fundraiserName || "Fundraising Platform",
            url: data.baseUrl,
        },
        fundraising: {
            "@type": "MonetaryGrant",
            amount: {
                "@type": "MonetaryAmount",
                currency: "IDR",
                value: data.targetAmount,
            },
            fundedAmount: {
                "@type": "MonetaryAmount",
                currency: "IDR",
                value: data.currentAmount,
            },
        },
        additionalProperty: [
            {
                "@type": "PropertyValue",
                name: "Funded Percentage",
                value: `${fundedPercentage}%`,
            },
            {
                "@type": "PropertyValue",
                name: "Target Amount",
                value: data.targetAmount.toString(),
            },
            {
                "@type": "PropertyValue",
                name: "Current Amount",
                value: data.currentAmount.toString(),
            },
        ],
    };
};

export const generateOrganizationSchema = (
    name: string,
    url: string,
    logo: string
) => ({
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url,
    logo,
});

export const generateBreadcrumbSchema = (
    items: { name: string; url: string }[]
) => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: item.url,
    })),
});

export const generateMetaTags = (data: MetaTagsInput) => {
    return {
        title: data.title,
        description: data.description,
        ogTitle: data.title,
        ogDescription: data.description,
        ogUrl: data.url,
        ogType: data.type || "website",
        ogImage: data.imageUrl || undefined,
        twitterCard: "summary_large_image",
        twitterTitle: data.title,
        twitterDescription: data.description,
        twitterImage: data.imageUrl || undefined,
    };
};