import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import type { MemberWorkload, Task } from '../types';

function WorkloadBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Available: 'badge-available',
    Moderate: 'badge-moderate',
    Overloaded: 'badge-overloaded',
  };
  return <span className={map[status] || 'badge-available'}>{status}</span>;
}

function TaskRow({ task }: { task: Task }) {
  const priorityColors: Record<string, string> = {
    Low: '#22c55e', Medium: '#6366f1', High: '#f59e0b', Critical: '#ef4444',
  };
  return (
    <div className="flex items-center justify-between py-3" style={{borderBottom: '1px solid #2e3148'}}>
      <div className="flex-1">
        <p className="text-sm font-medium text-white">{task.title}</p>
        <p className="text-xs mt-0.5" style={{color: '#94a3b8'}}>{task.complexity} • {task.estimatedHours}h</p>
      </div>
      <div className="flex items-center gap-3">
        <span style={{
          background: `${priorityColors[task.priority]}22`,
          color: priorityColors[task.priority],
          padding: '2px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: 500
        }}>{task.priority}</span>
        <span className="text-sm font-semibold" style={{color: '#6366f1'}}>{task.weight.toFixed(1)}</span>
      </div>
    </div>
  );
}

function MemberDetail({ member }: { member: MemberWorkload }) {
  const percentage = Math.min((member.totalWeight / 40) * 100, 100);
  const color = member.status === 'Available' ? '#22c55e' : member.status === 'Moderate' ? '#f59e0b' : '#ef4444';

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-xl"
            style={{background: 'linear-gradient(135deg, #6366f1, #8b5cf6)'}}>
            {member.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">{member.fullName}</h3>
            <p className="text-sm" style={{color: '#94a3b8'}}>{member.email}</p>
          </div>
        </div>
        <WorkloadBadge status={member.status} />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center p-3 rounded-lg" style={{background: '#222536'}}>
          <p className="text-2xl font-bold text-white">{member.totalTasks}</p>
          <p className="text-xs mt-1" style={{color: '#94a3b8'}}>Tasks</p>
        </div>
        <div className="text-center p-3 rounded-lg" style={{background: '#222536'}}>
          <p className="text-2xl font-bold text-white">{member.totalHours}h</p>
          <p className="text-xs mt-1" style={{color: '#94a3b8'}}>Hours</p>
        </div>
        <div className="text-center p-3 rounded-lg" style={{background: '#222536'}}>
          <p className="text-2xl font-bold" style={{color: '#6366f1'}}>{member.totalWeight.toFixed(1)}</p>
          <p className="text-xs mt-1" style={{color: '#94a3b8'}}>Weight</p>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex justify-between text-xs mb-2" style={{color: '#94a3b8'}}>
          <span>Workload Progress</span>
          <span>{member.totalWeight.toFixed(1)} / 40</span>
        </div>
        <div className="w-full rounded-full h-2" style={{background: '#222536'}}>
          <div className="h-2 rounded-full transition-all duration-500"
            style={{width: `${percentage}%`, background: color}} />
        </div>
        <div className="flex justify-between text-xs mt-1" style={{color: '#94a3b8'}}>
          <span>Available</span>
          <span>Moderate</span>
          <span>Overloaded</span>
        </div>
      </div>

      {member.tasks.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-white mb-3">Assigned Tasks</h4>
          {member.tasks.map(task => <TaskRow key={task.id} task={task} />)}
        </div>
      )}
    </div>
  );
}

export default function Members() {
  const [selected, setSelected] = useState<number | null>(null);

  const { data, isLoading } = useQuery<{members: MemberWorkload[]}>({
    queryKey: ['dashboard', '2026-01-01', '2026-12-31'],
    queryFn: async () => {
      const res = await api.get('/dashboard?weekStart=2026-01-01&weekEnd=2026-12-31');
      return res.data;
    },
  });

  const selectedMember = data?.members.find(m => m.userId === selected);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Members</h1>
        <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Team workload per member</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-1 space-y-3">
            {data?.members.map(member => (
              <div
                key={member.userId}
                onClick={() => setSelected(member.userId)}
                className="card cursor-pointer transition-all duration-200"
                style={{
                  borderColor: selected === member.userId ? '#6366f1' : '#2e3148',
                  background: selected === member.userId ? 'rgba(99,102,241,0.05)' : '#1a1d27'
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold"
                      style={{background: 'linear-gradient(135deg, #6366f1, #8b5cf6)'}}>
                      {member.fullName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{member.fullName}</p>
                      <p className="text-xs" style={{color: '#94a3b8'}}>{member.totalTasks} tasks</p>
                    </div>
                  </div>
                  <WorkloadBadge status={member.status} />
                </div>
              </div>
            ))}
          </div>

          <div className="col-span-2">
            {selectedMember ? (
              <MemberDetail member={selectedMember} />
            ) : (
              <div className="card flex items-center justify-center h-64">
                <div className="text-center">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#2e3148" strokeWidth="1.5" className="mx-auto mb-3">
                    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <path d="M23 21v-2a4 4 0 00-3-3.87"/>
                    <path d="M16 3.13a4 4 0 010 7.75"/>
                  </svg>
                  <p className="text-white font-medium">Select a member</p>
                  <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Click a member to view their workload details</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}