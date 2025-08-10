import { Router } from 'express';
import * as EsimController from '../controllers/EsimController';

const router = Router();

router.post('/esim/redemption', EsimController.createEsimRedemption);
router.get('/esim/quota', EsimController.getEsimQuota);
router.post('/esim/callback', EsimController.esimCallback);

export default router; 