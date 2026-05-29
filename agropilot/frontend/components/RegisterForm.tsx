'use client';

import { FormEvent, useState } from 'react';

const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

export default function RegisterForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('FARM_OWNER');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Security note:
  // - Account creation is restricted server-side to allow only SUPER_ADMIN to create users.
  // - This UI still collects role, but the backend will enforce allowed roles and single FARM_OWNER rule.


  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    const response = await fetch(`${apiUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role }),
    });
    const body = await response.json();
    setIsLoading(false);

    if (!response.ok) {
      setError(body.error || 'Registration failed');
      return;
    }
    setSuccess('Account created! You can now sign in.');
  };

  return (
    <div className="w-full max-w-md mx-auto bg-emerald-950/40 backdrop-blur-xl border border-emerald-500/10 shadow-2xl rounded-[2.5rem] p-10">
      <div className="mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent">Join AgroPilot</h1>
        <p className="text-slate-400 mt-3 text-sm">Precision tools for modern agriculture.</p>
      </div>

      
      <form onSubmit={handleSubmit} className="space-y-4">

        <div>
          <label className="block text-xs uppercase tracking-widest text-emerald-600/80 mb-2 ml-1" htmlFor="register-name">Full Name</label>
          <input
            id="register-name"
            className="w-full rounded-2xl border border-emerald-900/50 bg-emerald-950/50 p-4 text-white placeholder:text-emerald-800 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 outline-none transition-all"
            value={name}
            onChange={(e) => setName(e.target.value)}
            type="text"
            placeholder="Farm Owner Name"
            required
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-emerald-600/80 mb-2 ml-1" htmlFor="register-email">Email Address</label>
          <input
            id="register-email"
            className="w-full rounded-2xl border border-emerald-900/50 bg-emerald-950/50 p-4 text-white placeholder:text-emerald-800 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 outline-none transition-all"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="name@farm.com"
            required
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-emerald-600/80 mb-2 ml-1" htmlFor="register-password">Password</label>
          <input
            id="register-password"
            className="w-full rounded-2xl border border-emerald-900/50 bg-emerald-950/50 p-4 text-white placeholder:text-emerald-800 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 outline-none transition-all"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="••••••••"
            required
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-emerald-600/80 mb-2 ml-1" htmlFor="register-role">System Role</label>
          <select
            id="register-role"
            className="w-full rounded-2xl border border-emerald-900/50 bg-emerald-950/50 p-4 text-white outline-none focus:border-emerald-500/50 transition-all appearance-none"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="FARM_OWNER">Farm Owner</option>
            <option value="FARM_MANAGER">Farm Manager</option>
            <option value="WORKER">Field Worker</option>
          </select>
        </div>

        <button 
          disabled={isLoading}
          className="w-full mt-4 rounded-2xl bg-emerald-500 px-4 py-4 text-slate-950 font-bold tracking-tight transition-all hover:bg-emerald-400 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed" 
          type="submit"
        >
          {isLoading ? 'Creating Account...' : 'Initialize Account'}
        </button>
      </form>

      {error && (
        <div className="mt-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm text-center">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm text-center">
          {success}
        </div>
      )}
    </div>
  );
}
