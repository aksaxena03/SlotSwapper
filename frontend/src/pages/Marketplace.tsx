import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api, authHeaders } from '../services/api';

type Event = { id: string; title: string; startTime: string; endTime: string; status: 'BUSY'|'SWAPPABLE'|'SWAP_PENDING'; userId: string };

export function Marketplace() {
	const { apiBase, token } = useAuth();
	const [others, setOthers] = useState<Event[]>([]);
	const [mine, setMine] = useState<Event[]>([]);
	const [selectingFor, setSelectingFor] = useState<string | null>(null);
	const [myChoice, setMyChoice] = useState<string>('');
	const [error, setError] = useState<string | null>(null);

	async function load() {
		const res = await api<{ events: Event[] }>(`${apiBase}/swappable-slots`, { headers: authHeaders(token) });
		setOthers(res.events);
		const myRes = await api<{ events: Event[] }>(`${apiBase}/events`, { headers: authHeaders(token) });
		setMine(myRes.events.filter(e => e.status === 'SWAPPABLE'));
	}

	useEffect(() => { load(); }, []);

	async function requestSwap(theirSlotId: string) {
		setError(null);
		try {
			await api(`${apiBase}/swap-request`, {
				method: 'POST',
				headers: authHeaders(token),
				body: JSON.stringify({ mySlotId: myChoice, theirSlotId })
			});
			setSelectingFor(null);
			setMyChoice('');
			load();
		} catch (e: any) { setError(e.message); }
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
					<h1 className="text-2xl md:text-3xl font-bold text-white mb-7 drop-shadow-xl text-center">Marketplace</h1>
					{error && <p className="text-pink-400 text-sm mb-3">{error}</p>}
					<div className="grid gap-4">
						{others.map(ev => (
							<div key={ev.id} className="bg-white/10 backdrop-blur-md p-5 rounded-2xl shadow flex items-center gap-4 border border-white/15">
								<div className="flex-1">
									<div className="font-medium text-white drop-shadow">{ev.title}</div>
									<div className="text-sm text-violet-100/80">{new Date(ev.startTime).toLocaleString()} - {new Date(ev.endTime).toLocaleString()}</div>
								</div>
								<button className="text-violet-300 hover:underline" onClick={()=>{ setSelectingFor(ev.id); }}>Request Swap</button>
							</div>
						))}
					</div>
				</div>
			</div>

			{selectingFor && (
				<div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20">
					<div className="backdrop-blur-2xl bg-white/20 p-8 rounded-3xl shadow-2xl w-full max-w-md border border-white/15">
						<h2 className="font-semibold mb-3 text-white text-shadow">Choose one of your SWAPPABLE slots</h2>
						<select className="border p-2 rounded w-full mb-3 bg-white/10 text-white" value={myChoice} onChange={(e)=>setMyChoice(e.target.value)}>
							<option value="">Select slot</option>
							{mine.map(m => (
								<option key={m.id} value={m.id}>{m.title} ({new Date(m.startTime).toLocaleString()})</option>
							))}
						</select>
						<div className="flex gap-2 justify-end">
							<button className="px-3 py-2" onClick={()=>{ setSelectingFor(null); setMyChoice(''); }}>Cancel</button>
							<button disabled={!myChoice} className="bg-[#633bff]/80 text-white px-3 py-2 rounded disabled:opacity-50 shadow-md" onClick={()=>requestSwap(selectingFor)}>Send Request</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
