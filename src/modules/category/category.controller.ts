import { Request, Response } from "express";
import { CategoryService } from "./category.service";
import { successResponse } from "../../utils/response";

export class CategoryController {
  constructor(private categoryService: CategoryService) { }

  getAll = async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search as string;
    const sort = (req.query.sort as string) || "desc";

    const categories =
      await this.categoryService.getAllCategories(
        page,
        limit,
        search,
        sort
      );

    successResponse(res, "Kategori berhasil diambil", categories);
  };

  create = async (req: Request, res: Response) => {
    const { name } = req.body;
    if (!name) {
      throw new Error("Nama kategori wajib diisi");
    }

    const category = await this.categoryService.createCategory({ name });
    successResponse(res, "Kategori berhasil dibuat", category);
  }

    update = async (req: Request, res: Response) => {
      const { id } = req.params;
      const { name } = req.body;

      if (!name) {
        throw new Error("Nama kategori wajib diisi");
      }

      const result = await this.categoryService.updateCategory(String(id), name);

      successResponse(res, "Kategori berhasil diperbarui", result);
  };

  delete = async (req: Request, res: Response) => {
      const { id } = req.params;

      const result = await this.categoryService.deleteCategory(String(id));

      successResponse(res, "Kategori berhasil dihapus", result);
  };

    getStats = async (req: Request, res: Response) => {
      const stats = await this.categoryService.getStats();

      successResponse(res, "Stats berhasil diambil", stats);
  };
};