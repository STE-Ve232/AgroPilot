'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Activity, Sprout, AlertTriangle, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import CatalogExplorer from './CatalogExplorer';

const metrics = [
  { title: 'Revenue', value: '$1,240', detail: 'Egg & milk sales' },
  { title: 'Expenses', value: '$520', detail: 'Feed, fuel, labour' },
  { title: 'Inventory Alerts', value: '3', detail: 'Low stock items' },
];

const progressData = [
  { name: 'Week 1', progress: 10 },
  { name: 'Week 2', progress: 38 },
  { name: 'Week 3', progress: 62 },
  { name: 'Week 4', progress: 86 },
  { name: 'Harvest', progress: 100 },
];

interface Task {
  id: string;
  title: string;
  status: string;
  dueDate: string;
}

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem('agropilot_token');
      const userStr = localStorage.getItem('agropilot_user');
      if (!token || !userStr) return;

      try {
        const user = JSON.parse(userStr);
        const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
        const res = await fetch(`${apiUrl}/api/tasks/user/${user.id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setTasks(data.slice(0, 3)); // Show top 3 tasks
        }
      } catch (err) {
        console.error("Failed to fetch tasks", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-10">
      <header className="relative overflow-hidden rounded-[2.5rem] border border-emerald-900/40 bg-emerald-950/30 p-8 backdrop-blur-md shadow-2xl">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-emerald-500/5 blur-[80px]"></div>
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-400/90">Precision Operations</p>
            <h1 className="mt-2 text-5xl font-bold tracking-tight text-white">Command Center</h1>
            <p className="mt-4 max-w-xl text-slate-400 text-lg leading-relaxed">Integrated monitoring for high-yield African agricultural systems.</p>
          </div>
          <div className="group rounded-[2rem] border border-emerald-500/20 bg-emerald-500/5 p-6 backdrop-blur-sm transition-all hover:bg-emerald-500/10">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-300/60">System Health</p>
            <p className="mt-2 text-4xl font-bold text-emerald-400 tracking-tighter">Optimal</p>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div className="h-full w-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
            </div>
          </div>
        </div>
      </header>

      <CatalogExplorer />

      <section className="grid gap-6 md:grid-cols-3">
        {metrics.map((item, idx) => (
          <div key={item.title} className="group relative overflow-hidden rounded-[2rem] border border-emerald-900/30 bg-emerald-950/20 p-6 transition-all hover:border-emerald-500/30 hover:bg-emerald-950/40 shadow-lg">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-600/80 group-hover:text-emerald-400 transition-colors">{item.title}</p>
                {idx === 0 ? <TrendingUp size={16} className="text-emerald-500" /> : idx === 1 ? <Activity size={16} className="text-emerald-500" /> : <AlertTriangle size={16} className="text-rose-500" />}
              </div>
              <p className="text-4xl font-bold text-white tracking-tight">{item.value}</p>
              <p className="mt-2 text-sm text-emerald-100/40 font-medium">{item.detail}</p>
            </div>
            <div className="absolute -bottom-4 -right-4 opacity-5 group-hover:opacity-10 transition-opacity">
               {idx === 0 ? <TrendingUp size={120} /> : idx === 1 ? <Activity size={120} /> : <AlertTriangle size={120} />}
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="rounded-[2.5rem] border border-emerald-900/30 bg-emerald-950/20 p-8 shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-600/80 mb-1 flex items-center gap-2"><Sprout size={14}/> Live Growth</p>
              <h2 className="text-2xl font-semibold text-white">Maize Field A</h2>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-sm text-emerald-200">72% progress</span>
          </div>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#064e3b" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#059669', fontSize: 12 }} />
                <YAxis tick={{ fill: '#059669', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ 
                    background: '#064e3b', 
                    border: '1px solid #065f46', 
                    borderRadius: '12px',
                    color: '#ecfdf5' 
                  }} 
                  itemStyle={{ color: '#10b981' }}
                />
                <Line type="monotone" dataKey="progress" stroke="#22c55e" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] border border-emerald-900/30 bg-emerald-950/20 p-6">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Clock size={18} className="text-emerald-500"/> Tasks</h3>
            <div className="space-y-4">
              {isLoading ? (
                <div className="animate-pulse space-y-3">
                  <div className="h-16 bg-emerald-900/20 rounded-2xl"></div>
                  <div className="h-16 bg-emerald-900/20 rounded-2xl"></div>
                </div>
              ) : tasks.length > 0 ? tasks.map((task) => (
                <div key={task.id} className="rounded-2xl border border-emerald-900/20 bg-emerald-950/40 p-4 transition-transform hover:translate-x-1">
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-semibold text-white">{task.title}</p>
                    {task.status === 'COMPLETED' ? <CheckCircle size={14} className="text-emerald-400" /> : <Clock size={14} className="text-emerald-600" />}
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-emerald-600/60 font-medium">Due {new Date(task.dueDate).toLocaleDateString()}</span>
                    <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400 border border-emerald-500/20">{task.status}</span>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8">
                  <p className="text-sm text-emerald-700">No active tasks found.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
