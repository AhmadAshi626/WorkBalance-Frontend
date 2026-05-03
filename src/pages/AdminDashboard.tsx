import { useQuery } from '@tanstack/react-query';
import api from '../services/api';

export default function AdminDashboard() {
  const { data: teams, isLoading } = useQuery({
    queryKey: ['teams'],
    queryFn: async () => {
      const res = await api.get('/teams');
      return res.data;
    },
  });

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await api.get('/users');
      return res.data;
    },
  });

  const totalMembers = users?.filter((u: {role: string}) => u.role === 'Member').length ?? 0;
  const totalLeaders = users?.filter((u: {role: string}) => u.role === 'Leader').length ?? 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">System Overview</h1>
        <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Company-wide workload and team status</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="card" style={{borderLeft: '3px solid #6366f1'}}>
          <p className="text-sm font-medium" style={{color: '#94a3b8'}}>Total Teams</p>
          <p className="text-3xl font-bold text-white mt-1">{teams?.length ?? 0}</p>
        </div>
        <div className="card" style={{borderLeft: '3px solid #f59e0b'}}>
          <p className="text-sm font-medium" style={{color: '#94a3b8'}}>Team Leaders</p>
          <p className="text-3xl font-bold text-white mt-1">{totalLeaders}</p>
        </div>
        <div className="card" style={{borderLeft: '3px solid #22c55e'}}>
          <p className="text-sm font-medium" style={{color: '#94a3b8'}}>Total Members</p>
          <p className="text-3xl font-bold text-white mt-1">{totalMembers}</p>
        </div>
        <div className="card" style={{borderLeft: '3px solid #ef4444'}}>
          <p className="text-sm font-medium" style={{color: '#94a3b8'}}>Overloaded Teams</p>
          <p className="text-3xl font-bold text-white mt-1">{teams?.filter((t: {status: string}) => t.status === 'Overloaded').length ?? 0}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div>
          <h2 className="text-lg font-semibold text-white mb-4">All Teams</h2>
          <div className="grid grid-cols-2 gap-4">
            {teams?.map((team: {id: number; name: string; description: string; leaderName: string; memberCount: number; totalWeight: number; status: string}) => {
              const color = team.status === 'Available' ? '#22c55e' : team.status === 'Moderate' ? '#f59e0b' : '#ef4444';
              const percentage = Math.min((team.totalWeight / 30) * 100, 100);
              return (
                <div key={team.id} className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-base font-bold text-white">{team.name}</h3>
                      <p className="text-xs mt-1" style={{color: '#94a3b8'}}>{team.description}</p>
                    </div>
                    <span style={{
                      background: `${color}22`,
                      color: color,
                      padding: '3px 10px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: 500
                    }}>{team.status}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center p-2 rounded-lg" style={{background: '#222536'}}>
                      <p className="text-lg font-bold text-white">{team.memberCount}</p>
                      <p className="text-xs" style={{color: '#94a3b8'}}>Members</p>
                    </div>
                    <div className="text-center p-2 rounded-lg" style={{background: '#222536'}}>
                      <p className="text-lg font-bold" style={{color: '#6366f1'}}>{team.totalWeight.toFixed(1)}</p>
                      <p className="text-xs" style={{color: '#94a3b8'}}>Weight</p>
                    </div>
                    <div className="text-center p-2 rounded-lg" style={{background: '#222536'}}>
                      <p className="text-xs font-medium text-white truncate">{team.leaderName}</p>
                      <p className="text-xs" style={{color: '#94a3b8'}}>Leader</p>
                    </div>
                  </div>
                  <div className="w-full rounded-full h-1.5" style={{background: '#222536'}}>
                    <div className="h-1.5 rounded-full" style={{width: `${percentage}%`, background: color}} />
                  </div>
                </div>
              );
            })}
          </div>
          {(!teams || teams.length === 0) && (
            <div className="card text-center py-16">
              <p className="text-white font-medium">No teams created yet</p>
              <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Go to Team Management to create your first team</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}