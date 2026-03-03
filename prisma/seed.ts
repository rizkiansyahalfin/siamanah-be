import { PrismaClient, UserRole, CampaignStatus, PaymentStatus } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('🌱 Starting SIAmanah seed...');

    // ================================
    // 1. CATEGORIES
    // ================================
    const categories = await Promise.all([
        prisma.category.upsert({ where: { name: 'Pendidikan' }, update: {}, create: { name: 'Pendidikan' } }),
        prisma.category.upsert({ where: { name: 'Kesehatan' }, update: {}, create: { name: 'Kesehatan' } }),
        prisma.category.upsert({ where: { name: 'Bencana Alam' }, update: {}, create: { name: 'Bencana Alam' } }),
        prisma.category.upsert({ where: { name: 'Kemanusiaan' }, update: {}, create: { name: 'Kemanusiaan' } }),
        prisma.category.upsert({ where: { name: 'Lingkungan' }, update: {}, create: { name: 'Lingkungan' } }),
    ]);
    console.log(`✅ ${categories.length} categories seeded`);

    // ================================
    // 2. USERS
    // ================================
    const hashedPassword = await bcrypt.hash('password123', 10);

    const superadmin = await prisma.user.upsert({
        where: { email: 'superadmin@siamanah.com' },
        update: {},
        create: {
            email: 'superadmin@siamanah.com',
            password: hashedPassword,
            fullName: 'Superadmin SIAmanah',
            role: UserRole.SUPERADMIN,
            isVerified: true,
        },
    });

    const admin = await prisma.user.upsert({
        where: { email: 'admin@siamanah.com' },
        update: {},
        create: {
            email: 'admin@siamanah.com',
            password: hashedPassword,
            fullName: 'Admin SIAmanah',
            role: UserRole.ADMIN,
            isVerified: true,
        },
    });

    const fundraiser = await prisma.user.upsert({
        where: { email: 'fundraiser@siamanah.com' },
        update: {},
        create: {
            email: 'fundraiser@siamanah.com',
            password: hashedPassword,
            fullName: 'Yayasan Peduli Ummat',
            phone: '081234567891',
            role: UserRole.FUNDRAISER,
            isVerified: true,
            avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400',
        },
    });

    const donor = await prisma.user.upsert({
        where: { email: 'donor@siamanah.com' },
        update: {},
        create: {
            email: 'donor@siamanah.com',
            password: hashedPassword,
            fullName: 'Hamba Allah',
            phone: '081298765433',
            role: UserRole.DONOR,
            isVerified: true,
            avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400',
        },
    });

    console.log(`✅ 4 users seeded (superadmin, admin, fundraiser, donor)`);

    // ================================
    // 3. CAMPAIGNS
    // ================================
    const campaignsData = [
        {
            title: 'Bantu Pembangunan Masjid Pelosok Desa',
            slug: 'bantu-bangun-masjid-pelosok-desa',
            description: 'Masjid satu-satunya di desa Harapan rusak parah karena usia. Mari bantu bangun kembali agar warga bisa beribadah dengan nyaman dan khusyuk.',
            shortDescription: 'Pembangunan kembali masjid rusak di desa Harapan.',
            targetAmount: 200000000,
            currentAmount: 155000000,
            donorCount: 42,
            imageUrl: 'https://images.unsplash.com/photo-1585036156171-384164a8c6c4?w=800',
            categoryId: categories[0].id, // Pendidikan
            status: CampaignStatus.ACTIVE,
            endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days logic
        },
        {
            title: 'Sembako untuk Dhuafa Terdampak Banjir',
            slug: 'sembako-dhuafa-banjir',
            description: 'Ribuan keluarga harus mengungsi karena banjir melanda. Mereka butuh makanan siap saji, sembako, selimut, dan obat-obatan.',
            shortDescription: 'Bantuan sembako dan logistik darurat untuk korban banjir.',
            targetAmount: 50000000,
            currentAmount: 2500000,
            donorCount: 10,
            imageUrl: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=800',
            categoryId: categories[2].id, // Bencana Alam
            status: CampaignStatus.ACTIVE,
            endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        },
        {
            title: 'Biaya Medis Operasi Jantung Dek Ahmad',
            slug: 'operasi-jantung-dek-ahmad',
            description: 'Ahmad divonis jantung bocor sejak usia 1 tahun. Sekarang usianya 5 tahun dan harus segera dioperasi. Ayahnya cuma buruh tani lepas.',
            shortDescription: 'Bantu biaya operasi jantung bawaan dek Ahmad.',
            targetAmount: 120000000,
            currentAmount: 0,
            donorCount: 0,
            imageUrl: 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=800',
            categoryId: categories[1].id, // Kesehatan
            status: CampaignStatus.PENDING_REVIEW,
            endDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        },
        {
            title: 'Pembangunan Madrasah Darul Ilmi',
            slug: 'pembangunan-madrasah-darul-ilmi',
            description: 'Ratusan anak-anak mengaji di teras rumah warga. Kami ingin membangun gedung madrasah yang layak untuk mereka menuntut ilmu agama.',
            shortDescription: 'Bangun ruang kelas madrasah untuk anak-anak pelosok.',
            targetAmount: 300000000,
            currentAmount: 300000000,
            donorCount: 156,
            imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800',
            categoryId: categories[0].id, // Pendidikan
            status: CampaignStatus.FINISHED,
            endDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // Past date
        },
        {
            title: 'Bor Air Bersih Daerah Kekeringan',
            slug: 'bor-air-bersih-gunungkidul',
            description: 'Warga daerah Gunungkidul terus mengalami kekeringan ekstrem. Bantuan ini untuk melakukan pengeboran sumur air bersih dalam agar bisa diakses 500 Kepala Keluarga.',
            shortDescription: 'Pembuatan sumur bor air bersih mandiri untuk 500 KK.',
            targetAmount: 60000000,
            currentAmount: 15000000,
            donorCount: 20,
            imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800',
            categoryId: categories[4].id, // Lingkungan
            status: CampaignStatus.REJECTED,
            adminNote: 'Proposal kurang lengkap dan nomor rekening bukan atas nama yayasan.',
            endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        },
        {
            title: 'Santunan Yatim Piatu Bulanan',
            slug: 'santunan-yatim-piatu',
            description: 'Berbagi kebahagiaan setiap bulan dengan anak-anak panti asuhan.',
            shortDescription: 'Sponsori biaya hidup 50 anak yatim.',
            targetAmount: 20000000,
            currentAmount: 20000000,
            donorCount: 88,
            imageUrl: 'https://images.unsplash.com/photo-1593113560732-a81d11b32fe8?w=800',
            categoryId: categories[3].id, // Kemanusiaan
            status: CampaignStatus.ARCHIVED,
            endDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        }
    ];

    const seededCampaigns = [];
    for (const c of campaignsData) {
        const existing = await prisma.campaign.findUnique({ where: { slug: c.slug } });
        if (!existing) {
            const campaign = await prisma.campaign.create({
                data: {
                    ...c,
                    fundraiserId: fundraiser.id,
                },
            });
            seededCampaigns.push(campaign);
        } else {
            console.log(`   ⏭️  Campaign "${c.title}" already exists, skipping create, using existing.`);
            seededCampaigns.push(existing);
        }
    }
    console.log(`✅ ${seededCampaigns.length} campaigns seeded`);

    // ================================
    // 4. CAMPAIGN UPDATES (For Active & Finished)
    // ================================
    const activeCampaign = seededCampaigns.find(c => c.slug === 'bantu-bangun-masjid-pelosok-desa');
    const finishedCampaign = seededCampaigns.find(c => c.slug === 'pembangunan-madrasah-darul-ilmi');

    if (activeCampaign) {
        const existingUpdates = await prisma.campaignUpdate.count({ where: { campaignId: activeCampaign.id } });
        if (existingUpdates === 0) {
            await prisma.campaignUpdate.createMany({
                data: [
                    {
                        title: 'Pembersihan Lahan Selesai',
                        content: 'Alhamdulillah proses pembersihan lahan sudah selesai dan material asbes serta semen sudah didatangkan.',
                        campaignId: activeCampaign.id,
                    },
                    {
                        title: 'Pemasangan Tiang Pancang',
                        content: 'Hari ini warga bergotong royong mulai memasang pondasi. Terima kasih #OrangBaik SIAmanah!',
                        campaignId: activeCampaign.id,
                    }
                ],
                skipDuplicates: true
            });
        }
    }

    if (finishedCampaign) {
        const existingUpdates = await prisma.campaignUpdate.count({ where: { campaignId: finishedCampaign.id } });
        if (existingUpdates === 0) {
            await prisma.campaignUpdate.create({
                data: {
                    title: 'Peresmian Madrasah',
                    content: 'Alhamdulillah, hari ini kami mengadakan pengajian pembukaan bersama santri. Air mata haru dan senyum tawa anak-anak tak hentinya bersyukur atas donasi Anda semua.',
                    campaignId: finishedCampaign.id,
                }
            });
        }
    }

    console.log(`✅ Campaign updates seeded`);

    // ================================
    // 5. DONATIONS & PAYMENTS
    // ================================
    if (activeCampaign) {
        // PENDING DONATION
        const pendingOrderId = `DON-PENDING-1`;
        const existingPending = await prisma.donation.findUnique({ where: { orderId: pendingOrderId } });
        
        if (!existingPending) {
            const pendingDonation = await prisma.donation.create({
                data: {
                    orderId: pendingOrderId,
                    amount: 500000,
                    uniqueCode: 123,
                    totalPaid: 500123,
                    status: PaymentStatus.PENDING,
                    donorMessage: 'Semoga berkah',
                    campaignId: activeCampaign.id,
                    donorId: donor.id,
                }
            });

            await prisma.payment.create({
                data: {
                    donationId: pendingDonation.id,
                    orderId: pendingOrderId,
                    amount: 500123,
                    status: PaymentStatus.PENDING,
                    gateway: 'MIDTRANS',
                    paymentType: 'bank_transfer',
                }
            });
        }

        // PAID DONATION
        const paidOrderId = `DON-PAID-1`;
        const existingPaid = await prisma.donation.findUnique({ where: { orderId: paidOrderId } });
        
        if (!existingPaid) {
            const paidDonation = await prisma.donation.create({
                data: {
                    orderId: paidOrderId,
                    amount: 1000000,
                    uniqueCode: 456,
                    totalPaid: 1000456,
                    status: PaymentStatus.PAID,
                    donorMessage: 'Amin allahumma amin',
                    isAnonymous: true,
                    campaignId: activeCampaign.id,
                    donorId: donor.id,
                    paidAt: new Date(),
                }
            });

            await prisma.payment.create({
                data: {
                    donationId: paidDonation.id,
                    orderId: paidOrderId,
                    transactionId: 'trx_mock_12345',
                    amount: 1000456,
                    status: PaymentStatus.PAID,
                    gateway: 'MIDTRANS',
                    paymentType: 'gopay',
                    settlementTime: new Date(),
                }
            });
        }
    }

    if (finishedCampaign) {
        // ANOTHER PAID DONATION WITH GUEST
        const guestOrderId = `DON-GUEST-1`;
        const existingGuest = await prisma.donation.findUnique({ where: { orderId: guestOrderId } });
        
        if (!existingGuest) {
            const guestDonation = await prisma.donation.create({
                data: {
                    orderId: guestOrderId,
                    amount: 150000,
                    uniqueCode: 789,
                    totalPaid: 150789,
                    status: PaymentStatus.PAID,
                    guestName: 'Bapak Ilham',
                    guestEmail: 'ilhamkasep@mail.com',
                    guestPhone: '081999888777',
                    campaignId: finishedCampaign.id,
                    paidAt: new Date(),
                }
            });

            await prisma.payment.create({
                data: {
                    donationId: guestDonation.id,
                    orderId: guestOrderId,
                    transactionId: 'trx_mock_guest1',
                    amount: 150789,
                    status: PaymentStatus.PAID,
                    gateway: 'MIDTRANS',
                    paymentType: 'qris',
                    settlementTime: new Date(),
                }
            });
        }
    }

    console.log(`✅ Donations and payments seeded`);

    console.log('\n🎉 SIAmanah Seed completed successfully!');
    console.log('\n📋 Summary:');
    console.log('   Categories: Pendidikan, Kesehatan, Bencana Alam, Kemanusiaan, Lingkungan');
    console.log('   Users: superadmin, admin, fundraiser, donor');
    console.log('   Campaigns: ACTIVE, PENDING_REVIEW, FINISHED, REJECTED, ARCHIVED');
    console.log('   Donations: PAID (with user & guest), PENDING');
    console.log('\n🧪 Test accounts (password: password123):');
    console.log('   Superadmin: superadmin@siamanah.com');
    console.log('   Admin:      admin@siamanah.com');
    console.log('   Fundraiser: fundraiser@siamanah.com');
    console.log('   Donor:      donor@siamanah.com');
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
