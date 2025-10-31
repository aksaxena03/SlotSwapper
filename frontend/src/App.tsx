"use client"
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { Login } from './pages/Login';
import { SignUp } from './pages/SignUp';
import { Dashboard } from './pages/Dashboard';
import { Marketplace } from './pages/Marketplace';
import { RequestsPage } from './pages/RequestsPage';
import LandingPage from './pages/LandingPage';
import { AuthProvider, useAuth } from './context/AuthContext';

function ProtectedRoute({ children }: { children: JSX.Element }) {
	const { token } = useAuth();
	if (!token) return <Navigate to="/" replace />;
	return children;
}

function Navbar() {
	const { user, logout } = useAuth();
	return (
		<nav className="w-full border-b bg-white">
			<div className="max-w-5xl mx-auto flex items-center gap-4 p-3">
				<Link to="/" className="font-semibold">SlotSwapper</Link>
				<Link to="/dashboard">Dashboard</Link>
				<Link to="/market">Marketplace</Link>
				<Link to="/requests">Requests</Link>
				<div className="ml-auto flex items-center gap-2">
					<span className="text-sm text-gray-600">{user?.name}</span>
					<button onClick={logout} className="text-sm text-blue-600">Logout</button>
				</div>
			</div>
		</nav>
	);
}

export default function App() {
	return (
		<AuthProvider>
			<Routes>
				{/* Public routes */}
				<Route path="/" element={<LandingPage />} />
				<Route path="/login" element={<Login />} />
				<Route path="/signup" element={<SignUp />} />

				{/* Protected routes */}
				<Route
					path="/dashboard"
					element={
						<ProtectedRoute>
							<div>
								<Navbar />
								<Dashboard />
							</div>
						</ProtectedRoute>
					}
				/>
				<Route
					path="/market"
					element={
						<ProtectedRoute>
							<div>
								<Navbar />
								<Marketplace />
							</div>
						</ProtectedRoute>
					}
				/>
				<Route
					path="/requests"
					element={
						<ProtectedRoute>
							<div>
								<Navbar />
								<RequestsPage />
							</div>
						</ProtectedRoute>
					}
				/>
				{/* Fallback: redirect unknown routes to landing */}
				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
		</AuthProvider>
	);
}
