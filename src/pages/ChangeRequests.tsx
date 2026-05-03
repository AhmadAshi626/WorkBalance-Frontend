import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import type { ChangeRequest } from '../types';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    Pending: '#f59e0b',
    Approved: '#22c55e',
    Rejected: '#ef4444',
  };
  return (
    <span style={{
      background: `${colors[status]}22`,
      color: colors[status] || '#f59e0b',
      padding: '3px 10px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: 500
    }}>{status}</span>
  );
}

export default function ChangeRequests() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    taskId: 0,
    type: 'ChangeDueDate',
    oldValue: '',
    newValue: '',
  });

  const { data: requests, isLoading } = useQuery<ChangeRequest[]>({
    queryKey: ['change-requests'],
    queryFn: async () => {
      const res = await api.get('/changerequests');
      return res.data;
    },
  });

  const { data: tasks } = useQuery({
    queryKey: ['my-tasks-for-requests'],
    queryFn: async () => {
      const res = await api.get('/tasks');
      return res.data;
    },
  });

  const createRequest = useMutation({
    mutationFn: (data: typeof form) => api.post('/changerequests', data),
    onSuccess: () => {
      toast.success('Change request submitted!');
      queryClient.invalidateQueries({ queryKey: ['change-requests'] });
      setShowForm(false);
      setForm({ taskId: 0, type: 'ChangeDueDate', oldValue: '', newValue: '' });
    },
    onError: () => toast.error('Failed to submit request.'),
  });

  const reviewRequest = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.put(`/changerequests/${id}/review`, { status }),
    onSuccess: () => {
      toast.success('Request reviewed!');
      queryClient.invalidateQueries({ queryKey: ['change-requests'] });
    },
    onError: () => toast.error('Failed to review request.'),
  });

  const isLeaderOrAdmin = user?.role === 'Admin' || user?.role === 'Leader';

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Change Requests</h1>
          <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Manage task change requests</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Request'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-8">
          <h2 className="text-lg font-semibold text-white mb-6">Submit Change Request</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Task</label>
              <select className="input" value={form.taskId} onChange={e => setForm({...form, taskId: parseInt(e.target.value)})}>
                <option value={0}>Select a task</option>
                {tasks?.map((t: {id: number; title: string}) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Type</label>
              <select className="input" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                {['ChangeDueDate','ChangeOwner','IncreaseEffort'].map(t => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Old Value</label>
              <input className="input" value={form.oldValue} onChange={e => setForm({...form, oldValue: e.target.value})} placeholder="Current value" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>New Value</label>
              <input className="input" value={form.newValue} onChange={e => setForm({...form, newValue: e.target.value})} placeholder="Requested value" />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button
              className="btn-primary"
              onClick={() => {
                if (form.taskId === 0) {
                  toast.error('Please select a task.');
                  return;
                }
                createRequest.mutate(form);
              }}
              disabled={createRequest.isPending}
            >
              {createRequest.isPending ? 'Submitting...' : 'Submit Request'}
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
                {['Task','Requested By','Type','Old Value','New Value','Status', isLeaderOrAdmin ? 'Actions' : ''].map(h => (
                  <th key={h} style={{padding: '12px 16px', textAlign: 'left', color: '#94a3b8', fontSize: '12px', fontWeight: 500}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {requests?.map(req => (
                <tr key={req.id} style={{borderBottom: '1px solid #2e3148'}}>
                  <td style={{padding: '14px 16px'}}>
                    <p className="text-sm font-medium text-white">{req.taskTitle}</p>
                  </td>
                  <td style={{padding: '14px 16px'}}>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                        style={{background: 'linear-gradient(135deg, #6366f1, #8b5cf6)'}}>
                        {req.requestedByName.charAt(0)}
                      </div>
                      <span className="text-sm text-white">{req.requestedByName}</span>
                    </div>
                  </td>
                  <td style={{padding: '14px 16px'}}><span className="text-sm" style={{color: '#94a3b8'}}>{req.type}</span></td>
                  <td style={{padding: '14px 16px'}}><span className="text-sm text-white">{req.oldValue}</span></td>
                  <td style={{padding: '14px 16px'}}><span className="text-sm text-white">{req.newValue}</span></td>
                  <td style={{padding: '14px 16px'}}><StatusBadge status={req.status} /></td>
                  {isLeaderOrAdmin && (
                    <td style={{padding: '14px 16px'}}>
                      {req.status === 'Pending' && (
                        <div className="flex gap-2">
                          <button
                            className="btn-primary"
                            style={{padding: '4px 12px', fontSize: '12px'}}
                            onClick={() => reviewRequest.mutate({ id: req.id, status: 'Approved' })}
                          >
                            Approve
                          </button>
                          <button
                            className="btn-secondary"
                            style={{padding: '4px 12px', fontSize: '12px', color: '#ef4444'}}
                            onClick={() => reviewRequest.mutate({ id: req.id, status: 'Rejected' })}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {(!requests || requests.length === 0) && (
            <div className="text-center py-16">
              <p className="text-white font-medium">No change requests</p>
              <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Submit a request to change a task</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}