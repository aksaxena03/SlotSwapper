import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export type WsMessage = { type: string; data?: any };

export function useWebSocket(onMessage: (msg: WsMessage) => void) {
	const { wsUrl, user } = useAuth();
	useEffect(() => {
		if (!user) return;
		const url = `${wsUrl}?userId=${encodeURIComponent(user.id)}`;
		const ws = new WebSocket(url);
		ws.onmessage = (e) => {
			try { onMessage(JSON.parse(e.data)); } catch { /* ignore */ }
		};
		return () => ws.close();
	}, [wsUrl, user?.id]);
}
