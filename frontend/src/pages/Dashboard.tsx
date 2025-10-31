"use client"

import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api, authHeaders } from '../services/api';

export type Event = { id: string; title: string; startTime: string; endTime: string; status: 'BUSY'|'SWAPPABLE'|'SWAP_PENDING' };

export function Dashboard() {
	const { apiBase, token } = useAuth();
	const [events, setEvents] = useState<Event[]>([]);
	const [title, setTitle] = useState('');
	const [startTime, setStart] = useState('');
	const [endTime, setEnd] = useState('');

	async function load() {
		const res = await api<{ events: Event[] }>(`${apiBase}/events`, { headers: authHeaders(token) });
		setEvents(res.events);
	}

	useEffect(() => { load(); }, []);

	async function create() {
		await api(`${apiBase}/events`, {
			method: 'POST',
			headers: authHeaders(token),
			body: JSON.stringify({ 
				title, 
				startTime: new Date(startTime).toISOString(),
				endTime: new Date(endTime).toISOString(),
				status: 'BUSY' 
			})
		});
		setTitle(''); setStart(''); setEnd('');
		load();
	}

	async function makeSwappable(id: string) {
		await api(`${apiBase}/events/${id}`, {
			method: 'PATCH',
			headers: authHeaders(token),
			body: JSON.stringify({ status: 'SWAPPABLE' })
		});
		load();
	}

	async function remove(id: string) {
		await api(`${apiBase}/events/${id}`, { method: 'DELETE', headers: authHeaders(token) });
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
					<h1 className="text-2xl md:text-3xl font-bold text-white mb-7 drop-shadow-xl text-center">My Events</h1>
					<div className="mb-8 grid gap-2 md:grid-cols-4">
						<input className="border p-2 rounded bg-white/10 text-white placeholder:text-gray-300" placeholder="Title" value={title} onChange={(e)=>setTitle(e.target.value)} />
						<input className="border p-2 rounded bg-white/10 text-white" type="datetime-local" value={startTime} onChange={(e)=>setStart(e.target.value)} />
						<input className="border p-2 rounded bg-white/10 text-white" type="datetime-local" value={endTime} onChange={(e)=>setEnd(e.target.value)} />
						<button className="bg-[#633bff]/80 text-white p-2 rounded shadow-lg hover:bg-violet-600 transition" onClick={create}>Create</button>
					</div>
					<div className="grid gap-4">
						{events.map(ev => (
							<div key={ev.id} className="bg-white/10 backdrop-blur-md p-5 rounded-2xl shadow flex items-center gap-4 border border-white/15">
								<div className="flex-1">
									<div className="font-medium text-white drop-shadow">{ev.title}</div>
									<div className="text-sm text-violet-100/70">{new Date(ev.startTime).toLocaleString()} - {new Date(ev.endTime).toLocaleString()}</div>
									<div className="text-xs mt-1 text-blue-100/80">Status: {ev.status}</div>
								</div>
								<button className="text-violet-300 hover:underline" onClick={()=>makeSwappable(ev.id)}>Make Swappable</button>
								<button className="text-pink-300 hover:underline" onClick={()=>remove(ev.id)}>Delete</button>
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
