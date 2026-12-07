import { Router, Response } from 'express';
import {
  User,
  Session,
  Order,
  Review,
  ReturnRequest,
  AuditLog,
} from '../models/index.js';
import { AuthenticatedRequest, requireAuth } from '../middleware/security.js';

export const privacyRouter = Router();

privacyRouter.put('/privacy/consent', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      analytics = true,
      conciergeMarketing = false,
    } = req.body || {};

    const consentRecord = {
      essential: true,
      analytics: Boolean(analytics),
      conciergeMarketing: Boolean(conciergeMarketing),
      updatedAt: new Date(),
    };

    if (req.user) {
      req.user.privacyConsent = consentRecord;
      await req.user.save();
    }

    await AuditLog.create({
      actorId: req.user ? String(req.user._id) : 'anonymous',
      actorEmail: req.user?.email || 'visitor@aurelia.luxury',
      actorRole: req.user?.role || 'customer',
      action: 'PRIVACY_CONSENT_UPDATED',
      entityType: 'PrivacyConsent',
      entityId: req.user ? String(req.user._id) : 'cookie',
      ipAddress: req.ip || '127.0.0.1',
      metadata: consentRecord,
    });

    res.json({
      consent: consentRecord,
      message: 'GDPR / DPDP privacy preferences saved.',
    });
  } catch (err) {
    res.status(500).json({ error: 'PRIVACY_CONSENT_ERROR', message: (err as Error).message });
  }
});

privacyRouter.get(
  '/privacy/export',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user!;
      const [orders, reviews, returnRequests, auditHistory] = await Promise.all([
        Order.find({
          $or: [{ userId: user._id }, { customerEmail: user.email }],
        }).lean(),
        Review.find({ userId: user._id }).lean(),
        ReturnRequest.find({
          $or: [{ userId: user._id }, { customerEmail: user.email }],
        }).lean(),
        AuditLog.find({ actorEmail: user.email }).limit(50).lean(),
      ]);

      const exportPackage = {
        exportedAt: new Date().toISOString(),
        complianceStandard: 'GDPR Art. 20 & India DPDP Act 2023 Portable Dossier',
        controller: 'AURELIA ATELIER PRIVATE LIMITED',
        profile: {
          id: String(user._id),
          email: user.email,
          name: user.name,
          phone: user.phone,
          role: user.role,
          tier: user.tier,
          mfaEnabled: user.mfaEnabled,
          privacyConsent: user.privacyConsent,
          addresses: user.addresses,
          wishlist: user.wishlist,
          createdAt: user.createdAt,
        },
        orders,
        reviews,
        returnRequests,
        securityAuditTrail: auditHistory,
      };

      await AuditLog.create({
        actorId: String(user._id),
        actorEmail: user.email,
        actorRole: user.role,
        action: 'PRIVACY_DATA_EXPORTED',
        entityType: 'User',
        entityId: String(user._id),
        ipAddress: req.ip || '127.0.0.1',
      });

      res.json(exportPackage);
    } catch (err) {
      res.status(500).json({ error: 'PRIVACY_EXPORT_ERROR', message: (err as Error).message });
    }
  }
);

privacyRouter.delete(
  '/privacy/delete-account',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user!;

      if (user.role === 'admin' && user.email === 'admin@aurelia.luxury') {
        res.status(400).json({
          error: 'PRIMARY_CURATOR_PROTECTED',
          message: 'Primary Curator administrator account cannot be self-deleted.',
        });
        return;
      }

      // Anonymize historical orders for statutory tax compliance while erasing PII
      await Order.updateMany(
        { $or: [{ userId: user._id }, { customerEmail: user.email }] },
        {
          $set: {
            userId: null,
            customerEmail: `erased_${String(user._id).slice(-6)}@anonymized.aurelia.luxury`,
            customerName: 'Redacted Private Client (GDPR Art. 17)',
            customerPhone: 'REDACTED',
          },
        }
      );

      await Session.deleteMany({ userId: user._id });
      await User.deleteOne({ _id: user._id });

      await AuditLog.create({
        actorId: String(user._id),
        actorEmail: 'redacted@anonymized.aurelia.luxury',
        actorRole: user.role,
        action: 'GDPR_ACCOUNT_ERASED',
        entityType: 'User',
        entityId: String(user._id),
        ipAddress: req.ip || '127.0.0.1',
        severity: 'critical',
      });

      res.clearCookie('aurelia_session', { path: '/' });
      res.json({
        erased: true,
        message: 'Your personal account data has been permanently erased and historical tax records anonymized.',
      });
    } catch (err) {
      res.status(500).json({ error: 'ACCOUNT_DELETE_ERROR', message: (err as Error).message });
    }
  }
);
