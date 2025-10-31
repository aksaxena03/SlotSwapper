import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';
import authRoutes from './routes/auth';
import eventsRoutes from './routes/events';
import swapRoutes from './routes/swap';

const app = express();


const rawOrigins = process.env.CORS_ORIGIN || "http://localhost:5173";
const allowedOrigins = rawOrigins.split(",");

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like curl, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      return callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
}));
// const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
// app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api', swapRoutes);

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Store userId -> ws
const clients = new Map<string, WebSocket>();

wss.on('connection', (ws, req) => {
	const url = new URL(req.url || '', `http://${req.headers.host}`);
	const userId = url.searchParams.get('userId') || '';
	if (userId) clients.set(userId, ws as unknown as WebSocket);

	ws.on('close', () => {
		if (userId) clients.delete(userId);
	});
});

export function notifyUser(userId: string, message: unknown) {
	const client = clients.get(userId);
	if (client && (client as any).readyState === 1) {
		(client as any).send(JSON.stringify(message));
	}
}

const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || '0.0.0.0';
server.listen(port, host, () => {
	console.log(`API listening on http://${host}:${port}`);
});
