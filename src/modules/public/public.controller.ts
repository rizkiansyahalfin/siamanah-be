import { Request, Response } from "express";
import { publicService } from "./public.service";
import { successResponse } from "../../utils/response";

export class PublicController {
  async getAbout(req: Request, res: Response) {
    const aboutInfo = await publicService.getAboutInfo();
    return successResponse(res, "About information retrieved successfully", aboutInfo);
  }
}

export const publicController = new PublicController();
