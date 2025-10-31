"use client"

import React from "react";
import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden" style={{background: "linear-gradient(110deg, #28196a 0%, #291d3a 60%, #633bff 100%)"}}>
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute -top-36 -left-60 w-[650px] h-[400px] bg-white opacity-10 rounded-full blur-[120px] rotate-12" />
        <div className="absolute top-1/4 left-1/3 w-[900px] h-[700px] bg-[#633bff] opacity-15 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-150px] right-[-200px] w-[750px] h-[320px] bg-[#fff] opacity-15 rounded-full blur-[140px] rotate-3" />
        <div className="absolute bottom-[-80px] left-[15vw] w-[520px] h-[200px] bg-blue-400 opacity-10 rounded-full blur-[100px]" />
      </div>

      <nav className="flex justify-between items-center px-6 md:px-12 pt-2 z-10 mb-3 pb-3" style={{backdropFilter: 'blur(16px)', background: 'rgba(35,37,60,0.22)', borderRadius: '2rem', boxShadow: '0 2px 28px 0 rgba(65,121,221,0.07)', border: '1.5px solid rgba(255,255,255,0.12)'}}>
        <div className="flex items-center font-bold text-white text-xl tracking-wider drop-shadow">
          <span className="mr-2 size-7">🔄</span>
          SlotSwapper
        </div>
        <ul className="hidden md:flex gap-9 text-white/90 font-large">
          <li><Link to="/" className="hover:text-violet-300 transition">Home</Link></li>
          <li><Link to="/dashboard" className="hover:text-violet-300 transition">Dashboard</Link></li>
          <li><Link to="/market" className="hover:text-violet-300 transition">Marketplace</Link></li>
          <li><Link to="/requests" className="hover:text-violet-300 transition">Requests</Link></li>
          <li><Link to="/about" className="hover:text-violet-300 transition">About</Link></li>
        </ul>
        <div className="flex gap-2">
          <Link to="/login" className="ml-2 px-5 py-1 rounded-full bg-white/20 text-blue-100 font-semibold text-base shadow hover:bg-white/30 transition hidden md:block" style={{backdropFilter: 'blur(4px)', border: '1.2px solid rgba(255,255,255,0.15)'}}>Login</Link>
          <Link to="/signup" className="ml-2 px-5 py-1 rounded-full bg-[#633bff]/70 text-white font-semibold text-base shadow hover:bg-[#633bff]/90 transition hidden md:block" style={{backdropFilter: 'blur(4px)'}}>Sign Up</Link>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center flex-col px-1 text-center z-10">
        <div className="backdrop-blur-xl bg-white/7 rounded-[2.5rem] shadow-xl py-14 px-8 md:px-24 mt-24 md:mt-36 max-w-3xl mx-auto border border-white/20" style={{background: 'rgba(36,39,78,0.17)'}}>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight mb-6 drop-shadow-xl" style={{textShadow: '0 2px 40px #583f9c, 0 4px 60px #fff5'}}>Effortless Time Slot <br className="hidden md:block" /> Swapping & Event Management</h1>
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-8 font-medium" style={{textShadow: '0 1px 20px #3a327a44'}}>Welcome to <b>SlotSwapper</b> – manage your busy calendar, trade time slots, and coordinate with ease via our vibrant, intuitive platform.</p>
          <div className="mb-7 flex justify-center gap- flex-wrap">
            <Link to="/signup">
              <button className="px-7 py-3 rounded-full bg-[#633bff]/90 text-white font-extrabold text-base shadow-lg hover:bg-violet-500/90 transition border border-white/10 flex items-center gap-2">Sign up and start swapping</button>
            </Link>
            <Link to="/login">
              <button className="px-7 py-3 rounded-full bg-white/10 text-white font-extrabold text-base shadow-lg hover:bg-white/20 transition border border-white/10 flex items-center gap-2">Login</button>
            </Link>
          </div>
          <div className="flex justify-center gap-2 mb-9">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-200/80 shadow" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/40 shadow" />
            <span className="h-2.5 w-2.5 rounded-full bg-blue-400/40 shadow" />
          </div>
          <Link to="/dashboard">
            <button className="px-10 py-3 rounded-xl bg-gradient-to-r from-[#633bff] via-blue-700 to-blue-800 text-white font-black text-lg shadow-2xl hover:scale-105 transition flex items-center mx-auto border border-white/15 drop-shadow-xl">
              Go to Dashboard
              <svg className="ml-2" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
              </svg>
            </button>
          </Link>
        </div>
      </main>
    </div>
  );
}
