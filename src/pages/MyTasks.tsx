import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import type { Task } from '../types';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

function PriorityBadge({ priority }: { priority: string }) {
  const colors: Record<string, string> = {
    Low: '#22c55e', Medium: '#6366f1', High: '#f59e0b', Critical: '#ef4444',
  };
  return (
    <span style={{
      background: `${colors[priority]}22`,
      color: colors[priority] || '#6366f1',
      padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 500
    }}>{priority}</span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    New: '#6366f1', InProgress: '#f59e0b', Blocked: '#ef4444', Done: '#22c55e',
  };
  return (
    <span style={{
      background: `${colors[status]}22`,
      color: colors[status] || '#6366f1',
      padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 500
    }}>{status}</span>
  );
}

export default function MyTasks() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: tasks, isLoading } = useQuery<Task[]>({
    queryKey: ['my-tasks'],
    queryFn: async () => {
      const res = await api.get(`/tasks/user/${user?.id ?? 0}`);
      return res.data;
    },
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.put(`/tasks/${id}/status`, { status }),
    onSuccess: () => {
      toast.success('Status updated!');
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
    },
  });

  const acknowledge = useMutation({
    mutationFn: (id: number) => api.put(`/tasks/${id}/acknowledge`, {}),
    onSuccess: () => {
      toast.success('Task acknowledged!');
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
    },
    onError: () => toast.error('Failed to acknowledge task.'),
  });

  const totalWeight = tasks?.reduce((sum, t) => sum + t.weight, 0) ?? 0;
  const status = totalWeight <= 15 ? 'Available' : totalWeight <= 25 ? 'Moderate' : 'Overloaded';
  const statusColor = status === 'Available' ? '#22c55e' : status === 'Moderate' ? '#f59e0b' : '#ef4444';

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">My Tasks</h1>
        <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Tasks assigned to you</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="card" style={{borderLeft: '3px solid #6366f1'}}>
          <p className="text-sm font-medium" style={{color: '#94a3b8'}}>Total Tasks</p>
          <p className="text-3xl font-bold text-white mt-1">{tasks?.length ?? 0}</p>
        </div>
        <div className="card" style={{borderLeft: '3px solid #f59e0b'}}>
          <p className="text-sm font-medium" style={{color: '#94a3b8'}}>In Progress</p>
          <p className="text-3xl font-bold text-white mt-1">{tasks?.filter(t => t.status === 'InProgress').length ?? 0}</p>
        </div>
        <div className="card" style={{borderLeft: '3px solid #22c55e'}}>
          <p className="text-sm font-medium" style={{color: '#94a3b8'}}>Completed</p>
          <p className="text-3xl font-bold text-white mt-1">{tasks?.filter(t => t.status === 'Done').length ?? 0}</p>
        </div>
        <div className="card" style={{borderLeft: `3px solid ${statusColor}`}}>
          <p className="text-sm font-medium" style={{color: '#94a3b8'}}>My Workload</p>
          <p className="text-3xl font-bold mt-1" style={{color: statusColor}}>{totalWeight.toFixed(1)}</p>
          <p className="text-xs mt-1" style={{color: statusColor}}>{status}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {tasks?.map(task => (
            <div key={task.id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-base font-semibold text-white">{task.title}</h3>
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                    {!task.isAcknowledged && (
                      <span style={{
                        background: 'rgba(239,68,68,0.15)',
                        color: '#ef4444',
                        padding: '3px 10px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 500
                      }}>Not Acknowledged</span>
                    )}
                    {task.isAcknowledged && (
                      <span style={{
                        background: 'rgba(34,197,94,0.15)',
                        color: '#22c55e',
                        padding: '3px 10px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 500
                      }}>✓ Acknowledged</span>
                    )}
                  </div>
                  <p className="text-sm mb-3" style={{color: '#94a3b8'}}>{task.description}</p>
                  <div className="flex items-center gap-6 text-xs" style={{color: '#94a3b8'}}>
                    <span>Complexity: <span className="text-white">{task.complexity}</span></span>
                    <span>Hours: <span className="text-white">{task.estimatedHours}h</span></span>
                    <span>Weight: <span style={{color: '#6366f1'}} className="font-semibold">{task.weight.toFixed(1)}</span></span>
                    <span>Due: <span className="text-white">{new Date(task.dueDate).toLocaleDateString()}</span></span>
                  </div>
                </div>
                <div className="flex flex-col gap-2 ml-6">
                  <select
                    className="input"
                    style={{width: 'auto', padding: '6px 10px', fontSize: '12px'}}
                    value={task.status}
                    onChange={e => updateStatus.mutate({ id: task.id, status: e.target.value })}
                  >
                    {['New','InProgress','Blocked','Done'].map(s => <option key={s}>{s}</option>)}
                  </select>
                  {!task.isAcknowledged && (
                    <button
                      className="btn-primary"
                      style={{padding: '6px 12px', fontSize: '12px'}}
                      onClick={() => acknowledge.mutate(task.id)}
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {(!tasks || tasks.length === 0) && (
            <div className="card text-center py-16">
              <p className="text-white font-medium">No tasks assigned to you</p>
              <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Your team leader will assign tasks to you</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}