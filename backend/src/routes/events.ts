import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { getMyEvents, createEvent, updateEventStatus, deleteEvent } from '../controllers/eventController';

const router = Router();
router.use(requireAuth);
router.get('/', getMyEvents);
router.post('/', createEvent);
router.patch('/:id', updateEventStatus);
router.delete('/:id', deleteEvent);

export default router;
