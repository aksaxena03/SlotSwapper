"use client"

import { FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Link, useNavigate } from 'react-router-dom';

export function SignUp() {
	const { login, apiBase } = useAuth();
	const navigate = useNavigate();
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState<string | null>(null);
	useEffect(() => {
		if (localStorage.getItem('token')) {
		  navigate("/", { replace: true });
		}
	  }, [navigate]);


	async function onSubmit(e: FormEvent) {
		e.preventDefault();
		setError(null);
		try {
			const res = await api<{ user: any; token: string }>(`${apiBase}/auth/signup`, {
				method: 'POST',
				body: JSON.stringify({ name, email, password })
			});
			login(res.user, res.token);
			navigate('/');
		} catch (e: any) {
			setError(e.message);
		}
	}

	return (
		<div className="relative min-h-screen flex flex-col overflow-hidden items-center justify-center" style={{background: "linear-gradient(110deg, #28196a 0%, #291d3a 60%, #633bff 100%)"}}>
			<div className="pointer-events-none absolute inset-0 z-0">
				<div className="absolute -top-36 -left-60 w-[650px] h-[400px] bg-white opacity-10 rounded-full blur-[120px] rotate-12" />
				<div className="absolute top-1/4 left-1/3 w-[900px] h-[700px] bg-[#633bff] opacity-15 rounded-full blur-[160px]" />
				<div className="absolute bottom-[-150px] right-[-200px] w-[750px] h-[320px] bg-[#fff] opacity-15 rounded-full blur-[140px] rotate-3" />
				<div className="absolute bottom-[-80px] left-[15vw] w-[520px] h-[200px] bg-blue-400 opacity-10 rounded-full blur-[100px]" />
			</div>
			<div className="flex-1 flex items-center justify-center pt-20 pb-20 z-10 w-full">
				<div className="backdrop-blur-xl bg-white/7 rounded-3xl shadow-xl p-12 md:p-16 border border-white/18 w-full max-w-md mx-auto flex flex-col items-center justify-center" style={{background: 'rgba(36,39,78,0.17)'}}>
				<div className="text-2xl md:text-4xl font-extrabold text-white mb-7 drop-shadow-xl text-center">
					<span className="mr-2 size-7">🔄</span>
					SlotSwapper
				</div>
					<h1 className="text-2xl md:text-3xl font-extrabold text-white mb-7 drop-shadow-xl text-center">Sign Up</h1>
					<form className="flex flex-col gap-3 w-full" onSubmit={onSubmit}>
						<input className="border p-2 rounded bg-white/10 text-white placeholder:text-gray-300" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
						<input className="border p-2 rounded bg-white/10 text-white placeholder:text-gray-300" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
						<input className="border p-2 rounded bg-white/10 text-white placeholder:text-gray-300" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
						{error && <p className="text-pink-400 text-sm">{error}</p>}
						<button className="bg-[#633bff]/80 text-white p-2 rounded shadow-lg hover:bg-violet-600 transition">Create account</button>
						<p className="text-sm text-violet-200/90">Have an account? <Link to="/login" className="text-violet-300 underline">Login</Link></p>
					</form>
				</div>
			</div>
		</div>
	);
}
