import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { UserService } from './user.service';
import { z } from 'zod';
import { successResponse } from '../../utils/response';

// Perbaiki schema validasi
const createUserSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    fullName: z.string().min(3),
    phone: z.string().min(10),
    address: z.string().min(3),
    birthDate: z.string().min(3), // Ini akan di-parse ke Date di service
    categoryId: z.string().uuid(), // Tambahkan validasi categoryId
});

export class UserController {
    constructor(private userService: UserService) { }

    getAllFundraisers = async (req: Request, res: Response) => {
        const { categoryId, search } = req.query;

        const fundraisers = await this.userService.getFundraisers(
            categoryId as string,
            search as string
        );

        successResponse(res, "Fundraisers fetched successfully", fundraisers);
    };

    createFundraiser = async (req: Request, res: Response) => {
        // Validasi dengan zod
        const validatedData = createUserSchema.parse(req.body);

        // Konversi birthDate string ke Date
        const birthDate = new Date(validatedData.birthDate);
        
        // Validasi birthDate valid
        if (isNaN(birthDate.getTime())) {
            return res.status(400).json({ message: 'Format birthDate tidak valid' });
        }

        const newFundraiser = await this.userService.createFundraiserByAdmin({
            fullName: validatedData.fullName,
            email: validatedData.email,
            password: validatedData.password,
            phone: validatedData.phone,
            address: validatedData.address,
            birthDate: birthDate,
            categoryId: validatedData.categoryId
        });

        successResponse(res, "Fundraiser created successfully", newFundraiser);
    };
}