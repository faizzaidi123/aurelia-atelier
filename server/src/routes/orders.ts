import { Router, Request, Response } from 'express';
import { Order, ReturnRequest, AuditLog } from '../models/index.js';
import { AuthenticatedRequest, requireAuth } from '../middleware/security.js';

export const ordersRouter = Router();

ordersRouter.get('/orders/my', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const [orders, returns] = await Promise.all([
      Order.find({
        $or: [{ userId: user._id }, { customerEmail: user.email.toLowerCase() }],
      })
        .sort({ createdAt: -1 })
        .lean(),
      ReturnRequest.find({
        $or: [{ userId: user._id }, { customerEmail: user.email.toLowerCase() }],
      })
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    res.json({
      orders,
      returns,
    });
  } catch (err) {
    res.status(500).json({ error: 'ORDERS_FETCH_ERROR', message: (err as Error).message });
  }
});

ordersRouter.get('/orders/track/:orderNumber', async (req: Request, res: Response) => {
  try {
    const orderNumber = String(req.params.orderNumber).toUpperCase().trim();
    const order = await Order.findOne({ orderNumber }).lean();
    if (!order) {
      res.status(404).json({
        error: 'ORDER_NOT_FOUND',
        message: `No Atelier acquisition found with reference "${orderNumber}".`,
      });
      return;
    }

    const returnRequests = await ReturnRequest.find({ orderNumber }).lean();
    res.json({
      order,
      returnRequests,
    });
  } catch (err) {
    res.status(500).json({ error: 'ORDER_TRACK_ERROR', message: (err as Error).message });
  }
});

ordersRouter.post(
  '/orders/:orderNumber/return',
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const orderNumber = String(req.params.orderNumber).toUpperCase().trim();
      const order = await Order.findOne({ orderNumber });
      if (!order) {
        res.status(404).json({
          error: 'ORDER_NOT_FOUND',
          message: `Order "${orderNumber}" not found.`,
        });
        return;
      }

      const {
        reason = 'Acoustic / Dimensional Exchange',
        condition = 'opened_mint',
        resolutionType = 'refund',
        notes = '',
      } = req.body || {};

      const rmaNumber = `RMA-2026-${Math.floor(1000 + Math.random() * 9000)}`;

      const createdRma = await ReturnRequest.create({
        rmaNumber,
        orderId: order._id,
        orderNumber: order.orderNumber,
        userId: req.user?._id || order.userId || null,
        customerEmail: order.customerEmail,
        reason: String(reason),
        condition: ['unopened', 'opened_mint', 'transit_damage', 'calibration_issue'].includes(
          condition
        )
          ? condition
          : 'opened_mint',
        items: order.items.map((item) => ({
          productSlug: item.productSlug,
          name: item.name,
          quantity: item.quantity,
        })),
        resolutionType: ['refund', 'replacement', 'atelier_calibration'].includes(resolutionType)
          ? resolutionType
          : 'refund',
        status: 'white_glove_pickup_scheduled',
        pickupInstructions:
          'Armored Atelier Courier will collect the instrument in its bespoke flight case within 48 hours.',
        notes: String(notes),
      });

      order.timeline.push({
        status: 'return_scheduled',
        title: `White-Glove RMA Scheduled (${rmaNumber})`,
        description: `Resolution: ${resolutionType.toUpperCase()} — Reason: ${reason}`,
        timestamp: new Date(),
      });
      await order.save();

      await AuditLog.create({
        actorId: req.user ? String(req.user._id) : 'customer',
        actorEmail: order.customerEmail,
        actorRole: req.user?.role || 'customer',
        action: 'RMA_RETURN_INITIATED',
        entityType: 'ReturnRequest',
        entityId: rmaNumber,
        ipAddress: req.ip || '127.0.0.1',
        metadata: { orderNumber, resolutionType, reason },
      });

      res.status(201).json({
        returnRequest: createdRma,
        order,
      });
    } catch (err) {
      res.status(500).json({ error: 'RMA_CREATE_ERROR', message: (err as Error).message });
    }
  }
);
