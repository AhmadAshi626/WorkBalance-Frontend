import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import type { AnalyticsDto, MemberProductivityDto } from '../types';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  LineChart, Line, ResponsiveContainer, Legend
} from 'recharts';

export default function Analytics() {
  const { data, isLoading } = useQuery<AnalyticsDto>({
    queryKey: ['analytics'],
    queryFn: async () => {
      const res = await api.get('/analytics');
      return res.data;
    },
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Team productivity and workload trends</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="card" style={{borderLeft: '3px solid #22c55e'}}>
              <p className="text-sm font-medium" style={{color: '#94a3b8'}}>Tasks Completed</p>
              <p className="text-3xl font-bold text-white mt-1">{data?.totalTasksCompleted ?? 0}</p>
            </div>
            <div className="card" style={{borderLeft: '3px solid #6366f1'}}>
              <p className="text-sm font-medium" style={{color: '#94a3b8'}}>Avg Completion Weight</p>
              <p className="text-3xl font-bold text-white mt-1">{data?.averageCompletionWeight ?? 0}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="card">
              <h3 className="text-base font-semibold text-white mb-6">Weekly Workload Trend</h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={data?.weeklyTrends ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2e3148" />
                  <XAxis dataKey="week" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip contentStyle={{background: '#1a1d27', border: '1px solid #2e3148', borderRadius: '8px', color: '#f1f5f9'}} />
                  <Legend />
                  <Line type="monotone" dataKey="totalWeight" stroke="#6366f1" strokeWidth={2} dot={{fill: '#6366f1'}} name="Total Weight" />
                  <Line type="monotone" dataKey="totalTasks" stroke="#22c55e" strokeWidth={2} dot={{fill: '#22c55e'}} name="Total Tasks" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h3 className="text-base font-semibold text-white mb-6">Member Productivity</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data?.memberProductivity ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2e3148" />
                  <XAxis dataKey="fullName" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip contentStyle={{background: '#1a1d27', border: '1px solid #2e3148', borderRadius: '8px', color: '#f1f5f9'}} />
                  <Legend />
                  <Bar dataKey="totalTasksAssigned" fill="#f59e0b" radius={[4,4,0,0]} name="Assigned Tasks" />
                  <Bar dataKey="tasksCompleted" fill="#22c55e" radius={[4,4,0,0]} name="Completed Tasks" />
                  <Bar dataKey="totalWeight" fill="#6366f1" radius={[4,4,0,0]} name="Total Weight" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <h3 className="text-base font-semibold text-white mb-4">Member Completion Rates</h3>
            <table style={{width: '100%', borderCollapse: 'collapse'}}>
              <thead>
                <tr style={{borderBottom: '1px solid #2e3148'}}>
                  {['Member', 'Assigned', 'Completed', 'Total Weight', 'Completion Rate'].map(h => (
                    <th key={h} style={{padding: '12px 16px', textAlign: 'left', color: '#94a3b8', fontSize: '12px', fontWeight: 500}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data?.memberProductivity.map((m: MemberProductivityDto, i: number) => (
                  <tr key={i} style={{borderBottom: '1px solid #2e3148'}}>
                    <td style={{padding: '14px 16px'}}>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                          style={{background: 'linear-gradient(135deg, #6366f1, #8b5cf6)'}}>
                          {m.fullName.charAt(0)}
                        </div>
                        <span className="text-sm text-white">{m.fullName}</span>
                      </div>
                    </td>
                    <td style={{padding: '14px 16px'}}><span className="text-sm text-white">{m.totalTasksAssigned}</span></td>
                    <td style={{padding: '14px 16px'}}><span className="text-sm text-white">{m.tasksCompleted}</span></td>
                    <td style={{padding: '14px 16px'}}><span className="text-sm font-semibold" style={{color: '#6366f1'}}>{m.totalWeight.toFixed(1)}</span></td>
                    <td style={{padding: '14px 16px'}}>
                      <div className="flex items-center gap-2">
                        <div className="w-24 rounded-full h-1.5" style={{background: '#222536'}}>
                          <div className="h-1.5 rounded-full" style={{width: `${m.completionRate}%`, background: '#22c55e'}} />
                        </div>
                        <span className="text-sm text-white">{m.completionRate}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}