import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { getSwappable, createSwapRequest, respondToSwap, getIncoming, getOutgoing } from '../controllers/swapController';

const router = Router();
router.use(requireAuth);
router.get('/swappable-slots', getSwappable);
router.post('/swap-request', createSwapRequest);
router.post('/swap-response/:requestId', respondToSwap);
router.get('/swap-requests/incoming', getIncoming);
router.get('/swap-requests/outgoing', getOutgoing);

export default router;
