import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import type { Task } from '../types';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

function PriorityBadge({ priority }: { priority: string }) {
  const colors: Record<string, string> = {
    Low: 'rgba(34,197,94,0.15)',
    Medium: 'rgba(99,102,241,0.15)',
    High: 'rgba(245,158,11,0.15)',
    Critical: 'rgba(239,68,68,0.15)',
  };
  const textColors: Record<string, string> = {
    Low: '#22c55e',
    Medium: '#6366f1',
    High: '#f59e0b',
    Critical: '#ef4444',
  };
  return (
    <span style={{
      background: colors[priority] || colors.Medium,
      color: textColors[priority] || textColors.Medium,
      padding: '3px 10px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: 500
    }}>{priority}</span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    New: '#6366f1',
    InProgress: '#f59e0b',
    Blocked: '#ef4444',
    Done: '#22c55e',
  };
  return (
    <span style={{
      background: `${colors[status]}22`,
      color: colors[status] || '#6366f1',
      padding: '3px 10px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: 500
    }}>{status}</span>
  );
}

export default function Tasks() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const today = new Date().toISOString().split('T')[0];
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    assignedUserId: 0,
    priority: 'Medium',
    complexity: 'Medium',
    estimatedHours: 4,
    startDate: today,
    dueDate: nextWeek,
  });

  const { data: tasks, isLoading } = useQuery<Task[]>({
    queryKey: ['tasks'],
    queryFn: async () => {
      const res = await api.get('/tasks');
      return res.data;
    },
  });

  const { data: users } = useQuery({
    queryKey: ['team-members'],
    queryFn: async () => {
      if (user?.role === 'Leader') {
        const teamRes = await api.get('/teams/my-team');
        const team = teamRes.data;
        const usersRes = await api.get('/users');
        return usersRes.data.filter((u: {id: number; teamId?: number; isActive: boolean}) => u.teamId === team.id && u.isActive);
      }
      const res = await api.get('/users');
      return res.data.filter((u: {isActive: boolean}) => u.isActive);
    },
  });

  const createTask = useMutation({
    mutationFn: (data: typeof form) => {
      const payload = {
        title: data.title,
        description: data.description,
        assignedUserId: data.assignedUserId,
        priority: data.priority,
        complexity: data.complexity,
        estimatedHours: data.estimatedHours,
        startDate: `${data.startDate}T00:00:00.000Z`,
        dueDate: `${data.dueDate}T00:00:00.000Z`,
      };
      return api.post('/tasks', payload);
    },
    onSuccess: () => {
      toast.success('Task created successfully!');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setShowForm(false);
      setForm({
        title: '',
        description: '',
        assignedUserId: 0,
        priority: 'Medium',
        complexity: 'Medium',
        estimatedHours: 4,
        startDate: today,
        dueDate: nextWeek,
      });
    },
    onError: () => toast.error('Failed to create task.'),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.put(`/tasks/${id}/status`, { status }),
    onSuccess: () => {
      toast.success('Status updated!');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const deleteTask = useMutation({
    mutationFn: (id: number) => api.delete(`/tasks/${id}`),
    onSuccess: () => {
      toast.success('Task deleted.');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: () => toast.error('Failed to delete task.'),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Tasks</h1>
          <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Manage and track all tasks</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Task'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-8">
          <h2 className="text-lg font-semibold text-white mb-6">Create New Task</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Title</label>
              <input className="input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Task title" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Description</label>
              <textarea className="input" rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Task description" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Assign To</label>
              <select className="input" value={form.assignedUserId} onChange={e => setForm({...form, assignedUserId: parseInt(e.target.value)})}>
                <option value={0}>Select a member</option>
                {users?.map((u: {id: number; fullName: string}) => (
                  <option key={u.id} value={u.id}>{u.fullName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Priority</label>
              <select className="input" value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}>
                {['Low','Medium','High','Critical'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Complexity</label>
              <select className="input" value={form.complexity} onChange={e => setForm({...form, complexity: e.target.value})}>
                {['Simple','Medium','Complex'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Estimated Hours</label>
              <input type="number" className="input" value={form.estimatedHours} onChange={e => setForm({...form, estimatedHours: parseInt(e.target.value)})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Start Date</label>
              <input type="date" className="input" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Due Date</label>
              <input type="date" className="input" value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})} />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn-primary" onClick={() => createTask.mutate(form)} disabled={createTask.isPending}>
              {createTask.isPending ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="card">
          <table style={{width: '100%', borderCollapse: 'collapse'}}>
            <thead>
              <tr style={{borderBottom: '1px solid #2e3148'}}>
                {['Title','Assigned To','Priority','Complexity','Hours','Weight','Start Date','Due Date','Status','Actions'].map(h => (
                  <th key={h} style={{padding: '12px 16px', textAlign: 'left', color: '#94a3b8', fontSize: '12px', fontWeight: 500}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks?.map(task => (
                <tr key={task.id} style={{borderBottom: '1px solid #2e3148'}}>
                  <td style={{padding: '14px 16px'}}>
                    <p className="text-sm font-medium text-white">{task.title}</p>
                    <p className="text-xs mt-0.5" style={{color: '#94a3b8'}}>{task.description.substring(0, 40)}...</p>
                  </td>
                  <td style={{padding: '14px 16px'}}>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                        style={{background: 'linear-gradient(135deg, #6366f1, #8b5cf6)'}}>
                        {task.assignedUserName.charAt(0)}
                      </div>
                      <span className="text-sm text-white">{task.assignedUserName}</span>
                    </div>
                  </td>
                  <td style={{padding: '14px 16px'}}><PriorityBadge priority={task.priority} /></td>
                  <td style={{padding: '14px 16px'}}><span className="text-sm" style={{color: '#94a3b8'}}>{task.complexity}</span></td>
                  <td style={{padding: '14px 16px'}}><span className="text-sm text-white">{task.estimatedHours}h</span></td>
                  <td style={{padding: '14px 16px'}}><span className="text-sm font-semibold" style={{color: '#6366f1'}}>{task.weight.toFixed(1)}</span></td>
                  <td style={{padding: '14px 16px'}}><span className="text-sm" style={{color: '#94a3b8'}}>{new Date(task.startDate).toLocaleDateString()}</span></td>
                  <td style={{padding: '14px 16px'}}><span className="text-sm" style={{color: '#94a3b8'}}>{new Date(task.dueDate).toLocaleDateString()}</span></td>
                  <td style={{padding: '14px 16px'}}><StatusBadge status={task.status} /></td>
                  <td style={{padding: '14px 16px'}}>
                    <div className="flex flex-col gap-1">
                      <select
                        className="input"
                        style={{width: 'auto', padding: '4px 8px', fontSize: '12px'}}
                        value={task.status}
                        onChange={e => updateStatus.mutate({ id: task.id, status: e.target.value })}
                      >
                        {['New','InProgress','Blocked','Done'].map(s => <option key={s}>{s}</option>)}
                      </select>
                      <button
                        style={{padding: '4px 12px', fontSize: '12px', background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: 500}}
                        onClick={() => { if(window.confirm('Delete this task?')) deleteTask.mutate(task.id); }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!tasks || tasks.length === 0) && (
            <div className="text-center py-16">
              <p className="text-white font-medium">No tasks yet</p>
              <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Click "+ New Task" to create your first task</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}