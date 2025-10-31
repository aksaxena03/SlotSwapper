import { Response } from 'express';
import { prisma } from '../prisma/client';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth';

const eventCreateSchema = z.object({
	title: z.string().min(1),
	startTime: z.string().datetime(),
	endTime: z.string().datetime(),
	status: z.enum(['BUSY', 'SWAPPABLE']).default('BUSY')
});

const eventStatusSchema = z.object({ status: z.enum(['BUSY', 'SWAPPABLE', 'SWAP_PENDING']) });

export async function getMyEvents(req: AuthRequest, res: Response) {
	const userId = req.user!.id;
	const events = await prisma.event.findMany({ where: { userId }, orderBy: { startTime: 'asc' } });
	return res.json({ events });
}

export async function createEvent(req: AuthRequest, res: Response) {
	const parse = eventCreateSchema.safeParse(req.body);
	console.log(parse)
	if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });
	const userId = req.user!.id;
	const { title, startTime, endTime, status } = parse.data;
	const event = await prisma.event.create({ data: { title, startTime: new Date(startTime), endTime: new Date(endTime), status, userId } });
	return res.status(201).json({ event });
}

export async function updateEventStatus(req: AuthRequest, res: Response) {
	const id = req.params.id;
	const userId = req.user!.id;
	const parse = eventStatusSchema.safeParse(req.body);
	if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });
	// Ensure ownership
	const existing = await prisma.event.findUnique({ where: { id } });
	if (!existing || existing.userId !== userId) return res.status(404).json({ error: 'Event not found' });
	const event = await prisma.event.update({ where: { id }, data: { status: parse.data.status } });
	return res.json({ event });
}

export async function deleteEvent(req: AuthRequest, res: Response) {
	const id = req.params.id;
	const userId = req.user!.id;
	const existing = await prisma.event.findUnique({ where: { id } });
	if (!existing || existing.userId !== userId) return res.status(404).json({ error: 'Event not found' });
	await prisma.event.delete({ where: { id } });
	return res.status(204).send();
}
