import { Request, Response } from 'express';
import { PaymentService } from './payment.service';
import { successResponse } from '../../utils/response';

export class PaymentController {
  constructor(private paymentService: PaymentService) { }

  createPayment = async (req: Request, res: Response) => {
    const userId = (req as any).user?.id;
    const payload = req.body;

    if (!payload.amount || !payload.campaignId) {
      return res.status(400).json({
        success: false,
        message: 'Amount dan campaignId wajib diisi.'
      });
    }

    const result = await this.paymentService.processDonation(payload, userId);

    successResponse(res, 'Transaksi donasi berhasil dibuat.', result);
  }

  handleWebhook = async (req: Request, res: Response) => {
    // Panggil service untuk memproses dan memvalidasi payload
    const result = await this.paymentService.processWebhook(req.body);

    // WAJIB return 200 OK ke Midtrans
    successResponse(res, 'Webhook received successfully', result);
  };

  checkStatus = async (req: Request, res: Response) => {
    try {
      const { orderId } = req.params;

      if (!orderId) {
        return res.status(400).json({ success: false, message: 'orderId dibutuhkan' });
      }

      const result = await this.paymentService.getPaymentStatus(orderId as string);

      successResponse(res, 'Berhasil mengambil status pembayaran', result);
    } catch (error: any) {
      const statusCode = error.message.includes('tidak ditemukan') ? 404 : 500;
      return res.status(statusCode).json({
        success: false,
        message: error.message || 'Gagal mengambil status pembayaran'
      });
    }
  };
}
