import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api, authHeaders } from '../services/api';
import { useWebSocket } from '../services/ws';

type SwapRequest = { id: string; status: 'PENDING'|'ACCEPTED'|'REJECTED'; mySlotId: string; theirSlotId: string; requesterId: string; receiverId: string; createdAt: string };

export function RequestsPage() {
	const { apiBase, token } = useAuth();
	const [incoming, setIncoming] = useState<SwapRequest[]>([]);
	const [outgoing, setOutgoing] = useState<SwapRequest[]>([]);

	async function load() {
		const inc = await api<{ requests: SwapRequest[] }>(`${apiBase}/swap-requests/incoming`, { headers: authHeaders(token) });
		const out = await api<{ requests: SwapRequest[] }>(`${apiBase}/swap-requests/outgoing`, { headers: authHeaders(token) });
		setIncoming(inc.requests);
		setOutgoing(out.requests);
	}

	useEffect(() => { load(); }, []);

	useWebSocket((msg) => {
		if (['swap:new','swap:accepted','swap:rejected'].includes(msg.type)) load();
	});

	async function respond(id: string, status: 'ACCEPTED'|'REJECTED') {
		await api(`${apiBase}/swap-response/${id}`, {
			method: 'POST',
			headers: authHeaders(token),
			body: JSON.stringify({ status })
		});
		load();
	}

	return (
		<div className="relative min-h-screen flex flex-col overflow-hidden" style={{background: "linear-gradient(110deg, #28196a 0%, #291d3a 60%, #633bff 100%)"}}>
			<div className="pointer-events-none absolute inset-0 z-0">
				<div className="absolute -top-36 -left-60 w-[650px] h-[400px] bg-white opacity-10 rounded-full blur-[120px] rotate-12" />
				<div className="absolute top-1/4 left-1/3 w-[900px] h-[700px] bg-[#633bff] opacity-15 rounded-full blur-[160px]" />
				<div className="absolute bottom-[-150px] right-[-200px] w-[750px] h-[320px] bg-[#fff] opacity-15 rounded-full blur-[140px] rotate-3" />
				<div className="absolute bottom-[-80px] left-[15vw] w-[520px] h-[200px] bg-blue-400 opacity-10 rounded-full blur-[100px]" />
			</div>
			<div className="flex-1 flex items-center justify-center pt-16 pb-16 px-2 min-h-screen">
				<div className="backdrop-blur-xl bg-white/7 rounded-[2.5rem] shadow-xl p-10 md:p-16 border border-white/20 w-full max-w-5xl mx-auto z-10" style={{background: 'rgba(36,39,78,0.20)'}}>
					<div className="grid md:grid-cols-2 gap-6">
						<section>
							<h2 className="font-bold mb-3 text-white">Incoming</h2>
							<div className="grid gap-3">
								{incoming.map(r => (
									<div key={r.id} className="bg-white/10 backdrop-blur-md p-5 rounded-2xl shadow flex items-center gap-3 border border-white/15">
										<div className="flex-1">
											<div className="text-sm text-white">Request #{r.id.slice(0,8)} - <span className="uppercase text-xs">{r.status}</span></div>
											<div className="text-xs text-violet-100/80">Created {new Date(r.createdAt).toLocaleString()}</div>
										</div>
										{r.status === 'PENDING' && (
											<div className="flex gap-2">
												<button className="text-green-300 hover:underline" onClick={()=>respond(r.id,'ACCEPTED')}>Accept</button>
												<button className="text-pink-300 hover:underline" onClick={()=>respond(r.id,'REJECTED')}>Reject</button>
											</div>
										)}
									</div>
								))}
							</div>
						</section>
						<section>
							<h2 className="font-bold mb-3 text-white">Outgoing</h2>
							<div className="grid gap-3">
								{outgoing.map(r => (
									<div key={r.id} className="bg-white/10 backdrop-blur-md p-5 rounded-2xl shadow flex items-center gap-3 border border-white/15">
										<div className="flex-1">
											<div className="text-sm text-white">Request #{r.id.slice(0,8)} - <span className="uppercase text-xs">{r.status}</span></div>
											<div className="text-xs text-violet-100/80">Created {new Date(r.createdAt).toLocaleString()}</div>
										</div>
									</div>
								))}
							</div>
						</section>
					</div>
				</div>
			</div>
		</div>
	);
}
