import { Response } from 'express';
import { prisma } from '../prisma/client';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth';
import { notifyUser } from '../index';

const createSwapSchema = z.object({
	mySlotId: z.string().min(1),
	theirSlotId: z.string().min(1)
});

const respondSchema = z.object({ status: z.enum(['ACCEPTED', 'REJECTED']) });

export async function getSwappable(req: AuthRequest, res: Response) {
	const userId = req.user!.id;
	const events = await prisma.event.findMany({
		where: { status: 'SWAPPABLE', NOT: { userId } },
		orderBy: { startTime: 'asc' },
	});
	return res.json({ events });
}

export async function createSwapRequest(req: AuthRequest, res: Response) {
	const userId = req.user!.id;
	const parse = createSwapSchema.safeParse(req.body);
	if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });
	const { mySlotId, theirSlotId } = parse.data;

	const result = await prisma.$transaction(async (tx) => {
		const mine = await tx.event.findUnique({ where: { id: mySlotId } });
		const theirs = await tx.event.findUnique({ where: { id: theirSlotId } });
		if (!mine || !theirs) throw new Error('Event not found');
		if (mine.userId !== userId) throw new Error('Not owner of mySlot');
		if (theirs.userId === userId) throw new Error('Cannot swap with yourself');
		if (mine.status !== 'SWAPPABLE' || theirs.status !== 'SWAPPABLE') throw new Error('Slots must be SWAPPABLE');

		// Mark both as pending and create request
		const [updatedMine, updatedTheirs, request] = await Promise.all([
			tx.event.update({ where: { id: mySlotId }, data: { status: 'SWAP_PENDING' } }),
			tx.event.update({ where: { id: theirSlotId }, data: { status: 'SWAP_PENDING' } }),
			tx.swapRequest.create({
				data: {
					status: 'PENDING',
					mySlotId,
					theirSlotId,
					requesterId: userId,
					receiverId: theirs.userId,
				},
			}),
		]);
		return { updatedMine, updatedTheirs, request };
	});

	notifyUser(result.request.receiverId, { type: 'swap:new', data: result.request });
	return res.status(201).json({ request: result.request });
}

export async function respondToSwap(req: AuthRequest, res: Response) {
	const userId = req.user!.id;
	const requestId = req.params.requestId;
	const parse = respondSchema.safeParse(req.body);
	if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

	try {
		const output = await prisma.$transaction(async (tx) => {
			const reqDb = await tx.swapRequest.findUnique({ where: { id: requestId } });
			if (!reqDb) throw new Error('Request not found');
			if (reqDb.receiverId !== userId) throw new Error('Not authorized to respond');
			if (reqDb.status !== 'PENDING') throw new Error('Already processed');

			const mine = await tx.event.findUnique({ where: { id: reqDb.theirSlotId } });
			const theirs = await tx.event.findUnique({ where: { id: reqDb.mySlotId } });
			if (!mine || !theirs) throw new Error('Events missing');

			if (parse.data.status === 'REJECTED') {
				await Promise.all([
					tx.swapRequest.update({ where: { id: reqDb.id }, data: { status: 'REJECTED' } }),
					tx.event.update({ where: { id: mine.id }, data: { status: 'SWAPPABLE' } }),
					tx.event.update({ where: { id: theirs.id }, data: { status: 'SWAPPABLE' } }),
				]);
				return { notify: 'swap:rejected', reqDb } as const;
			}

			// ACCEPTED: swap owners and set BUSY
			await tx.swapRequest.update({ where: { id: reqDb.id }, data: { status: 'ACCEPTED' } });
			await tx.event.update({ where: { id: mine.id }, data: { userId: theirs.userId, status: 'BUSY' } });
			await tx.event.update({ where: { id: theirs.id }, data: { userId: mine.userId, status: 'BUSY' } });
			return { notify: 'swap:accepted', reqDb } as const;
		});

		// Notify both users
		notifyUser(output.reqDb.requesterId, { type: output.notify, data: { id: requestId } });
		notifyUser(output.reqDb.receiverId, { type: output.notify, data: { id: requestId } });
		return res.json({ ok: true });
	} catch (e: any) {
		return res.status(400).json({ error: e.message || 'Swap failed' });
	}
}

export async function getIncoming(req: AuthRequest, res: Response) {
	const userId = req.user!.id;
	const list = await prisma.swapRequest.findMany({ where: { receiverId: userId }, orderBy: { createdAt: 'desc' } });
	return res.json({ requests: list });
}

export async function getOutgoing(req: AuthRequest, res: Response) {
	const userId = req.user!.id;
	const list = await prisma.swapRequest.findMany({ where: { requesterId: userId }, orderBy: { createdAt: 'desc' } });
	return res.json({ requests: list });
}
