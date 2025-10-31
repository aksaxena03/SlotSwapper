import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { prisma } from '../src/prisma/client';
import { createSwapRequest, respondToSwap } from '../src/controllers/swapController';
import type { AuthRequest } from '../src/middleware/auth';

function mockRes() {
	const res: any = {};
	res.statusCode = 200;
	res.status = (code: number) => { res.statusCode = code; return res; };
	res.jsonPayload = undefined as any;
	res.json = (payload: any) => { res.jsonPayload = payload; return res; };
	res.send = () => res;
	return res;
}

const hasDb = !!process.env.DATABASE_URL;

describe('swap logic', () => {
	if (!hasDb) {
		it('skipped because DATABASE_URL is not set', () => {
			expect(true).toBeTrue();
		});
		return;
	}

	let userA: any; let userB: any; let eventA: any; let eventB: any; let requestId: string;

	beforeAll(async () => {
		await prisma.swapRequest.deleteMany();
		await prisma.event.deleteMany();
		await prisma.user.deleteMany();

		userA = await prisma.user.create({ data: { name: 'A', email: 'a@test.com', password: 'x' } });
		userB = await prisma.user.create({ data: { name: 'B', email: 'b@test.com', password: 'x' } });
		eventA = await prisma.event.create({ data: { title: 'A-slot', startTime: new Date(), endTime: new Date(Date.now()+3600000), status: 'SWAPPABLE', userId: userA.id } });
		eventB = await prisma.event.create({ data: { title: 'B-slot', startTime: new Date(), endTime: new Date(Date.now()+3600000), status: 'SWAPPABLE', userId: userB.id } });
	});

	afterAll(async () => {
		await prisma.$disconnect();
	});

	it('creates swap request and sets both slots to SWAP_PENDING', async () => {
		const req = { body: { mySlotId: eventA.id, theirSlotId: eventB.id }, user: { id: userA.id, email: userA.email } } as unknown as AuthRequest;
		const res = mockRes();
		await createSwapRequest(req, res as any);
		expect(res.statusCode).toBe(201);
		requestId = res.jsonPayload.request.id;
		const a = await prisma.event.findUnique({ where: { id: eventA.id } });
		const b = await prisma.event.findUnique({ where: { id: eventB.id } });
		expect(a?.status).toBe('SWAP_PENDING');
		expect(b?.status).toBe('SWAP_PENDING');
	});

	it('receiver accepts; owners swap and both become BUSY', async () => {
		const req = { params: { requestId }, body: { status: 'ACCEPTED' }, user: { id: userB.id, email: userB.email } } as unknown as AuthRequest;
		const res = mockRes();
		await respondToSwap(req, res as any);
		expect(res.statusCode).toBe(200);
		const a = await prisma.event.findUnique({ where: { id: eventA.id } });
		const b = await prisma.event.findUnique({ where: { id: eventB.id } });
		expect(a?.userId).toBe(userB.id);
		expect(b?.userId).toBe(userA.id);
		expect(a?.status).toBe('BUSY');
		expect(b?.status).toBe('BUSY');
	});
});
