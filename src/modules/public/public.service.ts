import { PrismaClient } from "@prisma/client";
import PrismaInstance from "../../database";

export interface AboutStats {
  totalCampaigns: number;
  totalDonation: number;
  totalDonors: number;
}

export interface AboutResponse {
  vision: string;
  mission: string;
  stats: AboutStats;
}

export class PublicService {
  constructor(private prisma: PrismaClient) {}

  async getAboutInfo(): Promise<AboutResponse> {
    const [totalCampaigns, totalDonationAgg, totalDonorsAgg] = await this.prisma.$transaction([
      this.prisma.campaign.count({ where: { deletedAt: null } }),
      this.prisma.campaign.aggregate({
        _sum: { currentAmount: true },
        where: { deletedAt: null }
      }),
      this.prisma.campaign.aggregate({
        _sum: { donorCount: true },
        where: { deletedAt: null }
      })
    ]);

    return {
      vision: "Menjadi platform fundraising paling transparan dan berdampak di Indonesia, menghubungkan jutaan kebaikan dengan mereka yang membutuhkan.",
      mission: "Memberdayakan komunitas melalui teknologi filantropi yang aman, mudah, dan transparan untuk menciptakan perubahan sosial yang berkelanjutan.",
      stats: {
        totalCampaigns,
        totalDonation: Number(totalDonationAgg._sum.currentAmount) || 0,
        totalDonors: totalDonorsAgg._sum.donorCount || 0
      }
    };
  }
}

export const publicService = new PublicService(PrismaInstance);
