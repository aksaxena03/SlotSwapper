import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type User = { id: string; name: string; email: string };

interface AuthContextValue {
	user: User | null;
	token: string | null;
	login: (user: User, token: string) => void;
	logout: () => void;
	apiBase: string;
	wsUrl: string;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [token, setToken] = useState<string | null>(null);
	const apiBase = import.meta.env.VITE_API_BASE as string;
	const wsUrl = import.meta.env.VITE_WS_URL as string;

	useEffect(() => {
		const saved = localStorage.getItem('auth');
		if (saved) {
			const parsed = JSON.parse(saved);
			setUser(parsed.user);
			setToken(parsed.token);
		}
	}, []);

	const value = useMemo(
		() => ({
			user,
			token,
			login: (u: User, t: string) => {
				setUser(u);
				setToken(t);
				localStorage.setItem('auth', JSON.stringify({ user: u, token: t }));
			},
			logout: () => {
				setUser(null);
				setToken(null);
				localStorage.removeItem('auth');
				localStorage.removeItem('token');

			},
			apiBase,
			wsUrl,
		}),
		[user, token, apiBase, wsUrl]
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error('useAuth must be used within AuthProvider');
	return ctx;
}
