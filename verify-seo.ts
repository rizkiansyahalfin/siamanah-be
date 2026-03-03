import {
    generateCampaignSchema,
    generateOrganizationSchema,
    generateBreadcrumbSchema,
    generateMetaTags
} from './src/utils/schemaGenerator';

console.log('=== DEMONSTRASI FITUR SEO ===\n');

const baseUrl = 'https://donasikita.id';
const mockCampaign = {
    id: 'campaign-123',
    slug: 'bantu-anak-yatim-sekolah',
    title: 'Bantu Anak Yatim Sekolah',
    description: 'Bantu biaya sekolah untuk 100 anak yatim di pelosok desa.',
    imageUrl: 'https://images.cloudinary.com/campaign-123.jpg',
    targetAmount: 100000000,
    currentAmount: 25000000,
    createdAt: new Date(),
    fundraiserName: 'Yayasan Peduli Anak',
    baseUrl: baseUrl
};

// 1. JSON-LD Schema Kampanye
console.log('1. [JSON-LD] Campaign Schema:');
const campaignSchema = generateCampaignSchema(mockCampaign);
console.log(JSON.stringify(campaignSchema, null, 2));
console.log('\n---\n');

// 2. SEO Meta Tags (OpenGraph & Twitter)
console.log('2. [Meta Tags] OpenGraph & Twitter:');
const metaTags = generateMetaTags({
    title: mockCampaign.title,
    description: mockCampaign.description,
    url: `${baseUrl}/campaigns/${mockCampaign.slug}`,
    imageUrl: mockCampaign.imageUrl,
    type: 'article'
});
console.log(JSON.stringify(metaTags, null, 2));
console.log('\n---\n');

// 3. Breadcrumb Schema
console.log('3. [JSON-LD] Breadcrumb:');
const breadcrumb = generateBreadcrumbSchema([
    { name: 'Home', url: baseUrl },
    { name: 'Campaigns', url: `${baseUrl}/campaigns` },
    { name: mockCampaign.title, url: `${baseUrl}/campaigns/${mockCampaign.slug}` }
]);
console.log(JSON.stringify(breadcrumb, null, 2));
console.log('\n---\n');

// 4. Organization Schema
console.log('4. [JSON-LD] Organization:');
const orgSchema = generateOrganizationSchema(
    'DonasiKita',
    baseUrl,
    `${baseUrl}/logo.png`
);
console.log(JSON.stringify(orgSchema, null, 2));
