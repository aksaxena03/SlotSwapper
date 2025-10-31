import { Request, Response } from 'express';
import { prisma } from '../prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const authSchema = z.object({
	name: z.string().min(1).optional(),
	email: z.string().email(),
	password: z.string().min(6)
});

export async function signup(req: Request, res: Response) {
	const parse = authSchema.safeParse(req.body);
	if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });
	const { name, email, password } = parse.data;
	const existing = await prisma.user.findUnique({ where: { email } });
	if (existing) return res.status(409).json({ error: 'Email already registered' });
	const hashed = await bcrypt.hash(password, 10);
	const user = await prisma.user.create({ data: { name: name || email.split('@')[0], email, password: hashed } });
	const token = jwt.sign({ 
		id: user.id,
		email: user.email 
	}, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
	return res.status(201).json({ user: { id: user.id, name: user.name, email: user.email }, token });
}

export async function login(req: Request, res: Response) {
	const parse = authSchema.pick({ email: true, password: true }).safeParse(req.body);
	if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });
	const { email, password } = parse.data;
	const user = await prisma.user.findUnique({ where: { email } });
	if (!user) return res.status(401).json({ error: 'Invalid credentials' });
	const ok = await bcrypt.compare(password, user.password);
	if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
	const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
	return res.json({ user: { id: user.id, name: user.name, email: user.email }, token });
}
