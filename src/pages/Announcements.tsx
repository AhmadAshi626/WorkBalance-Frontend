import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Announcements() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', targetLeaderId: '' });

  const { data: announcements, isLoading } = useQuery({
    queryKey: ['announcements'],
    queryFn: async () => {
      const res = await api.get('/announcements');
      return res.data;
    },
  });

  const { data: leaders } = useQuery({
    queryKey: ['leaders'],
    queryFn: async () => {
      const res = await api.get('/users');
      return res.data.filter((u: {role: string}) => u.role === 'Leader');
    },
    enabled: user?.role === 'Admin',
  });

  const createAnnouncement = useMutation({
    mutationFn: (data: {title: string; message: string; targetLeaderId: number}) =>
      api.post('/announcements', data),
    onSuccess: () => {
      toast.success('Announcement sent!');
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      setShowForm(false);
      setForm({ title: '', message: '', targetLeaderId: '' });
    },
    onError: () => toast.error('Failed to send announcement.'),
  });

  const markAsRead = useMutation({
    mutationFn: (id: number) => api.put(`/announcements/${id}/read`, {}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['announcements'] }),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Announcements</h1>
          <p className="text-sm mt-1" style={{color: '#94a3b8'}}>
            {user?.role === 'Admin' ? 'Send announcements to team leaders' : 'Announcements from Admin'}
          </p>
        </div>
        {user?.role === 'Admin' && (
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ New Announcement'}
          </button>
        )}
      </div>

      {showForm && user?.role === 'Admin' && (
        <div className="card mb-8">
          <h2 className="text-lg font-semibold text-white mb-6">Send Announcement</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Target Leader</label>
              <select className="input" value={form.targetLeaderId} onChange={e => setForm({...form, targetLeaderId: e.target.value})}>
                <option value="">Select a leader</option>
                {leaders?.map((l: {id: number; fullName: string}) => (
                  <option key={l.id} value={l.id}>{l.fullName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Title</label>
              <input className="input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Announcement title" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Message</label>
              <textarea className="input" rows={4} value={form.message} onChange={e => setForm({...form, message: e.target.value})} placeholder="Write your message..." />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn-primary" onClick={() => createAnnouncement.mutate({
              title: form.title,
              message: form.message,
              targetLeaderId: parseInt(form.targetLeaderId)
            })} disabled={createAnnouncement.isPending}>
              {createAnnouncement.isPending ? 'Sending...' : 'Send Announcement'}
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {announcements?.map((a: {id: number; title: string; message: string; sentByAdminName: string; targetLeaderName: string; isRead: boolean; createdAt: string}) => (
            <div
              key={a.id}
              className="card cursor-pointer transition-all"
              style={{borderLeft: `3px solid ${a.isRead ? '#2e3148' : '#6366f1'}`}}
              onClick={() => !a.isRead && markAsRead.mutate(a.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-base font-semibold text-white">{a.title}</h3>
                    {!a.isRead && (
                      <span style={{background: 'rgba(99,102,241,0.15)', color: '#6366f1', padding: '2px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: 500}}>New</span>
                    )}
                  </div>
                  <p className="text-sm mb-3" style={{color: '#94a3b8'}}>{a.message}</p>
                  <div className="flex items-center gap-4 text-xs" style={{color: '#94a3b8'}}>
                    <span>From: <span className="text-white">{a.sentByAdminName}</span></span>
                    {user?.role === 'Admin' && <span>To: <span className="text-white">{a.targetLeaderName}</span></span>}
                    <span>{new Date(a.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {(!announcements || announcements.length === 0) && (
            <div className="card text-center py-16">
              <p className="text-white font-medium">No announcements yet</p>
              <p className="text-sm mt-1" style={{color: '#94a3b8'}}>
                {user?.role === 'Admin' ? 'Send an announcement to a team leader' : 'No announcements from admin yet'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}