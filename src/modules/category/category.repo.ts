import { CampaignStatus, Category, Prisma, PrismaClient } from "@prisma/client";

export interface CreateCategoryInput {
    name: string;
}

export interface AssignAdminInput {
    userId: string;
    categoryId: string;
}

export class CategoryRepository {
    constructor(private prisma: PrismaClient) { }

    async findById(id: string): Promise<Category | null> {
        return this.prisma.category.findUnique({
            where: { id },
        });
    }

    async findAll(
        skip: number,
        take: number,
        search?: string,
        sort: string = "desc"
    ): Promise<Category[]> {

        const where: Prisma.CategoryWhereInput | undefined = search
            ? {
                name: {
                    contains: search,
                    mode: "insensitive",
                },
            }
            : undefined;

        return this.prisma.category.findMany({
            include: {
                _count: { select: { campaigns: true } },
            },
            skip,
            take,
            where,
            orderBy: {
                name: sort === "asc" ? "asc" : "desc",
            },
        });
    }

    async findByName(name: string): Promise<Category | null> {
        return this.prisma.category.findUnique({ where: { name } });
    }

    async create(data: CreateCategoryInput): Promise<Category> {
        return this.prisma.category.create({ data });
    }

    async addAdmin(userId: string, categoryId: string) {
        return this.prisma.categoryAdmin.create({
            data: { userId, categoryId }
        });
    }

    async update(id: string, data: Partial<Category>): Promise<Category> {
        return this.prisma.category.update({
            where: { id },
            data,
        });
    }

    async delete(id: string): Promise<Category> {
        return this.prisma.category.delete({
            where: { id },
        });
    }

    async getStats() {
        const [totalCategories, campaignPerCategory] =
            await this.prisma.$transaction([

                this.prisma.category.count(),

                this.prisma.category.findMany({
                    select: {
                        id: true,
                        name: true,
                        _count: {
                            select: { campaigns: true },
                        },
                    },
                }),
            ]);

        return {
            totalCategories,
            campaignPerCategory,
        };
    }
}