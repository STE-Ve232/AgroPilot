import Dashboard from '../components/Dashboard';

export default function Page() {
  return (
    <main className="min-h-screen bg-[#050c07] text-white px-4 py-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <section className="rounded-[32px] border border-emerald-500/20 bg-emerald-950/40 p-8 shadow-[0_0_50px_-12px_rgba(16,185,129,0.2)] backdrop-blur-md">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="uppercase tracking-[0.3em] text-emerald-300/80">Digital Farm Manager</p>
              <h1 className="mt-4 text-4xl font-semibold text-white sm:text-5xl">AgroPilot delivers smart crop, livestock and worker management for modern African farms.</h1>
              <p className="mt-4 max-w-xl text-slate-400">Plan fields, track harvest stages, monitor livestock, manage inventory, and get intelligent recommendations from one responsive dashboard.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="/login" className="rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400">Login</a>
              <a href="/register" className="rounded-full border border-emerald-500/40 px-6 py-3 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/10">Register</a>
            </div>
          </div>
        </section>

        <Dashboard />
      </div>
    </main>
  );
}
