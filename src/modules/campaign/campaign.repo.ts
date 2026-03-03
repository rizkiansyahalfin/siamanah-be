// src/modules/campaign/campaign.dto.ts
import { CampaignStatus, CampaignUpdate, PrismaClient } from "@prisma/client";
import { Prisma, Campaign } from "@prisma/client";


export interface ArchiveFilterDto {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  archiveReason?: string;
}

export interface SimilarCampaignDto {
  categoryId: string;
  excludeId: string;
  limit?: number;
}

export interface CreateCampaignDto {
  title: string;
  description: string;
  shortDescription?: string;
  categoryId: string;
  targetAmount: number;
  endDate: string | Date;
  imageUrl?: string;
  imageId?: string;
  gallery?: any;
}

export interface CampaignFilterDto {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  status?: CampaignStatus;
  fundraiserId?: string;
}

export interface UpdateCampaignDto {
  title?: string;
  description?: string;
  shortDescription?: string;
  categoryId?: string;
  targetAmount?: number;
  endDate?: string | Date;
  imageUrl?: string;
  imageId?: string;
  gallery?: any;
  status?: CampaignStatus;
}

export interface CreateCampaignUpdateDto {
  title: string;
  content: string;
}

export class CampaignRepository {
  constructor(private prisma: PrismaClient) { }

  // ==============================
// ARCHIVE CAMPAIGN
// ==============================
async archiveCampaign(id: string, reason: string) {
  return await this.prisma.campaign.update({
    where: { id },
    data: {
      status: CampaignStatus.ARCHIVED,
      archivedAt: new Date(),
      archiveReason: reason,
    },
  });
}

// ==============================
// FIND SIMILAR CAMPAIGNS
// ==============================
async findSimilar(categoryId: string, excludeId: string) {
  return await this.prisma.campaign.findMany({
    where: {
      categoryId,
      status: CampaignStatus.ACTIVE,
      id: { not: excludeId },
      deletedAt: null,
    },
    take: 3,
    orderBy: { createdAt: "desc" },
  });
}

  async findById(id: string): Promise<Campaign | null> {
    return this.prisma.campaign.findUnique({ where: { id } });
  }

  async updateStatus(
    id: string,
    status: CampaignStatus,
    adminId?: string
  ) {
    return this.prisma.campaign.update({
      where: { id },
      data: {
        status,
        approvedBy: adminId,
        approvedAt: new Date(),
      },
    });
  }

  async reject(
    id: string,
    reason: string,
    adminId: string
  ) {
    return this.prisma.campaign.update({
      where: { id },
      data: {
        status: CampaignStatus.REJECTED,
        adminNote: reason,
        approvedBy: adminId,
        approvedAt: new Date(),
      },
    });
  }

  async create(data: Prisma.CampaignCreateInput): Promise<Campaign> {
    return await this.prisma.campaign.create({
      data,
    });
  }

  async findAll(
    skip: number,
    take: number,
    where: Prisma.CampaignWhereInput
  ) {
    // Ensure soft-deleted campaigns are excluded
    const whereWithSoftDelete = {
      ...where,
      deletedAt: null
    };
    
    const [campaigns, total] = await this.prisma.$transaction([
      this.prisma.campaign.findMany({
        skip,
        take,
        where: whereWithSoftDelete,
        orderBy: { createdAt: "desc" },
        include: {
          category: {
            select: {
              id: true,
              name: true,
            },
          },
          fundraiser: {
            select: {
              id: true,
              fullName: true,
              avatarUrl: true,
            },
          },
        },
      }),
      this.prisma.campaign.count({ where: whereWithSoftDelete }),
    ]);

    return { campaigns, total };
  }

  async findBySlug(slug: string): Promise<Campaign | null> {
    return await this.prisma.campaign.findUnique({
      where: { slug },
    });
  }

  async findByIdOrSlug(identifier: string): Promise<Campaign | null> {
    // Cek apakah identifier adalah UUID valid
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);

    const where: Prisma.CampaignWhereInput = isUuid
      ? { id: identifier }
      : { slug: identifier };

    // Pastikan tidak mengambil yang sudah dihapus (Soft Delete check)
    where.deletedAt = null;

    return await this.prisma.campaign.findFirst({
      where,
      include: {
        fundraiser: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
        updates: {
          orderBy: { createdAt: 'desc' } // Berita terbaru di atas
        },
        _count: {
          select: { donations: true }
        }
      },
    });
  }

  // Update Campaign
  async update(id: string, data: Prisma.CampaignUpdateInput): Promise<Campaign> {
    return await this.prisma.campaign.update({
      where: { id },
      data,
    });
  }

  // Soft Delete (Isi deletedAt, jangan hapus baris DB)
  async softDelete(id: string): Promise<Campaign> {
    return await this.prisma.campaign.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: CampaignStatus.SUSPENDED
      },
    });
  }

  // Tambah Berita/Update Kampanye
  async createUpdate(campaignId: string, data: { title: string; content: string }): Promise<CampaignUpdate> {
    return await this.prisma.campaignUpdate.create({
      data: {
        ...data,
        campaignId
      }
    });
  }

  async getStats() {
    const [total, active, finished, aggregations] = await this.prisma.$transaction([
      // 1. Hitung Total Campaign
      this.prisma.campaign.count(),

      // 2. Hitung Campaign yang Aktif
      this.prisma.campaign.count({ where: { status: 'ACTIVE' } }),

      // 3. Hitung Campaign Selesai
      this.prisma.campaign.count({ where: { status: 'FINISHED' } }),

      // 4. Hitung Total Uang & Donatur
      this.prisma.campaign.aggregate({
        _sum: {
          currentAmount: true,
          donorCount: true
        }
      })
    ]);

    return { total, active, finished, aggregations };
  }
}