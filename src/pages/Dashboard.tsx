import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import type { Dashboard, MemberWorkload } from '../types';
import { useAuth } from '../context/AuthContext';

function StatCard({ title, value, subtitle, color }: { title: string; value: number | string; subtitle?: string; color: string }) {
  return (
    <div className="card" style={{borderLeft: `3px solid ${color}`}}>
      <p className="text-sm font-medium" style={{color: '#94a3b8'}}>{title}</p>
      <p className="text-3xl font-bold text-white mt-1">{value}</p>
      {subtitle && <p className="text-xs mt-1" style={{color: '#94a3b8'}}>{subtitle}</p>}
    </div>
  );
}

function WorkloadBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Available: 'badge-available',
    Moderate: 'badge-moderate',
    Overloaded: 'badge-overloaded',
  };
  return <span className={map[status] || 'badge-available'}>{status}</span>;
}

function MemberCard({ member }: { member: MemberWorkload }) {
  const percentage = Math.min((member.totalWeight / 40) * 100, 100);
  const color = member.status === 'Available' ? '#22c55e' : member.status === 'Moderate' ? '#f59e0b' : '#ef4444';

  return (
    <div className="card hover:border-indigo-500 transition-all duration-200 cursor-pointer">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm"
            style={{background: 'linear-gradient(135deg, #6366f1, #8b5cf6)'}}>
            {member.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-white text-sm">{member.fullName}</p>
            <p className="text-xs" style={{color: '#94a3b8'}}>{member.email}</p>
          </div>
        </div>
        <WorkloadBadge status={member.status} />
      </div>

      <div className="space-y-3">
        <div className="flex justify-between text-xs" style={{color: '#94a3b8'}}>
          <span>Workload</span>
          <span>{member.totalWeight.toFixed(1)} / 40</span>
        </div>
        <div className="w-full rounded-full h-1.5" style={{background: '#222536'}}>
          <div className="h-1.5 rounded-full transition-all duration-500"
            style={{width: `${percentage}%`, background: color}} />
        </div>
      </div>

      <div className="flex justify-between mt-4 pt-4" style={{borderTop: '1px solid #2e3148'}}>
        <div className="text-center">
          <p className="text-lg font-bold text-white">{member.totalTasks}</p>
          <p className="text-xs" style={{color: '#94a3b8'}}>Tasks</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-white">{member.totalHours}h</p>
          <p className="text-xs" style={{color: '#94a3b8'}}>Hours</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-white">{member.totalWeight.toFixed(1)}</p>
          <p className="text-xs" style={{color: '#94a3b8'}}>Weight</p>
        </div>
      </div>
    </div>
  );
}

function MemberDashboard({ userId }: { userId: number }) {
  const { data, isLoading } = useQuery({
    queryKey: ['my-workload'],
    queryFn: async () => {
      const res = await api.get(`/dashboard/member/${userId}?weekStart=2026-01-01&weekEnd=2026-12-31`);
      return res.data;
    },
  });

  const status = data?.status ?? 'Available';
  const color = status === 'Available' ? '#22c55e' : status === 'Moderate' ? '#f59e0b' : '#ef4444';
  const percentage = Math.min(((data?.totalWeight ?? 0) / 30) * 100, 100);

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard title="My Tasks" value={data?.totalTasks ?? 0} subtitle="Assigned to you" color="#6366f1" />
        <StatCard title="Total Hours" value={`${data?.totalHours ?? 0}h`} subtitle="Estimated effort" color="#f59e0b" />
        <StatCard title="My Workload" value={(data?.totalWeight ?? 0).toFixed(1)} subtitle={status} color={color} />
      </div>
      <div className="card mb-6">
        <div className="flex justify-between text-sm mb-3">
          <span className="font-medium text-white">Workload Progress</span>
          <span style={{color: '#94a3b8'}}>{(data?.totalWeight ?? 0).toFixed(1)} / 30</span>
        </div>
        <div className="w-full rounded-full h-3" style={{background: '#222536'}}>
          <div className="h-3 rounded-full transition-all duration-500" style={{width: `${percentage}%`, background: color}} />
        </div>
        <div className="flex justify-between text-xs mt-2" style={{color: '#94a3b8'}}>
          <span>🟢 Available (0-15)</span>
          <span>🟡 Moderate (16-25)</span>
          <span>🔴 Overloaded (26+)</span>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  
  const [start, setStart] = useState('2026-01-01');
  const [end, setEnd] = useState('2026-12-31');

  const { data, isLoading, refetch } = useQuery<Dashboard>({
    queryKey: ['dashboard', start, end],
    queryFn: async () => {
      const res = await api.get(`/dashboard?weekStart=${start}&weekEnd=${end}`);
      return res.data;
    },
    enabled: user?.role === 'Admin' || user?.role === 'Leader',
  });

  if (user?.role === 'Member') {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">My Dashboard</h1>
          <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Your personal workload overview</p>
        </div>
        <MemberDashboard userId={user.id} />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {user?.role === 'Leader' ? 'Team Dashboard' : 'System Dashboard'}
          </h1>
          <p className="text-sm mt-1" style={{color: '#94a3b8'}}>
            {user?.role === 'Leader' ? 'Your team workload overview' : 'All teams workload overview'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input type="date" className="input" style={{width: 'auto'}} value={start} onChange={e => setStart(e.target.value)} />
          <span style={{color: '#94a3b8'}}>to</span>
          <input type="date" className="input" style={{width: 'auto'}} value={end} onChange={e => setEnd(e.target.value)} />
          <button className="btn-primary" onClick={() => refetch()}>Apply</button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-4 gap-4 mb-8">
            <StatCard title="Total Members" value={data?.members.length ?? 0} subtitle="Active this period" color="#6366f1" />
            <StatCard title="Total Tasks" value={data?.totalTasks ?? 0} subtitle="Assigned this period" color="#22c55e" />
            <StatCard title="Total Weight" value={(data?.totalWeight ?? 0).toFixed(1)} subtitle="Combined workload" color="#f59e0b" />
            <StatCard title="Overloaded" value={data?.overloadedCount ?? 0} subtitle="Need attention" color="#ef4444" />
          </div>

          <h2 className="text-lg font-semibold text-white mb-4">
            {user?.role === 'Leader' ? 'My Team Members' : 'All Members'}
          </h2>
          <div className="grid grid-cols-3 gap-4">
            {data?.members.map(member => (
              <MemberCard key={member.userId} member={member} />
            ))}
          </div>

          {(!data?.members || data.members.length === 0) && (
            <div className="card text-center py-16">
              <p className="text-white font-medium">No members found</p>
              <p className="text-sm mt-1" style={{color: '#94a3b8'}}>
                {user?.role === 'Leader' ? 'No members assigned to your team yet' : 'Register team members to see workload data'}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}