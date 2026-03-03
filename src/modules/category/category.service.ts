import { CampaignStatus, Category } from "@prisma/client";
import { CategoryRepository, CreateCategoryInput } from "./category.repo";

export class CategoryService {
  constructor(private categoryRepo: CategoryRepository) { }

  async getAllCategories(
    page: number = 1,
    limit: number = 10,
    search?: string,
    sort: string = "desc"
  ) {
    const skip = (page - 1) * limit;

    return this.categoryRepo.findAll(
      skip,
      limit,
      search,
      sort
    );
  }

  async createCategory(payload: CreateCategoryInput): Promise<Category> {
    const existing = await this.categoryRepo.findByName(payload.name);
    if (existing) {
      throw new Error("Kategori dengan nama tersebut sudah ada");
    }
    return await this.categoryRepo.create(payload);
  }

  async assignAdminToCategory(userId: string, categoryId: string) {
    // Logika tambahan bisa ditambahkan di sini (cek apakah user ada, dll)
    return await this.categoryRepo.addAdmin(userId, categoryId);
  }

    async updateCategory(id: string, name: string) {
    const existing = await this.categoryRepo.findById(id);

    if (!existing) {
      throw new Error("Category not found");
    }

    return this.categoryRepo.update(id, { name });
  }

  async deleteCategory(id: string) {
    const existing = await this.categoryRepo.findById(id);

    if (!existing) {
      throw new Error("Category not found");
    }

    return this.categoryRepo.delete(id);
  }

  async getStats() {
    return this.categoryRepo.getStats();
  }
}