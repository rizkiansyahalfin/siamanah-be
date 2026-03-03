import { prisma } from './src/config/prisma';

async function testQuery() {
    try {
        console.log('Testing campaign query...');
        const skip = 0;
        const limit = 3;
        const where = { status: 'ACTIVE' };
        
        console.log('Querying campaigns with category relation...');
        const campaigns = await prisma.campaign.findMany({
            take: 3,
            where: {
                deletedAt: null
            },
            include: {
                category: true,
            }
        });

        console.log('Query successful!');
        console.log('Campaigns:', JSON.stringify(campaigns, null, 2));
    } catch (error) {
        console.error('Query failed!');
        console.error(error);
    } finally {
        await prisma.$disconnect();
    }
}

testQuery();
