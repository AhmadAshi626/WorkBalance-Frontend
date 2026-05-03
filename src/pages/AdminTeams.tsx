import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminTeams() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', leaderId: '' });
  const [assigningMember, setAssigningMember] = useState(false);
  const [memberForm, setMemberForm] = useState({ userId: '', teamId: '' });

  if (user?.role !== 'Admin') return <Navigate to="/dashboard" />;

  const { data: teams, isLoading } = useQuery({
    queryKey: ['teams'],
    queryFn: async () => {
      const res = await api.get('/teams');
      return res.data;
    },
  });

  const { data: leaders } = useQuery({
    queryKey: ['leaders'],
    queryFn: async () => {
      const res = await api.get('/users');
      return res.data.filter((u: {role: string}) => u.role === 'Leader');
    },
  });

  const { data: members } = useQuery({
    queryKey: ['members-only'],
    queryFn: async () => {
      const res = await api.get('/users');
      return res.data.filter((u: {role: string}) => u.role === 'Member');
    },
  });

  const createTeam = useMutation({
    mutationFn: (data: {name: string; description: string; leaderId?: number}) =>
      api.post('/teams', data),
    onSuccess: () => {
      toast.success('Team created!');
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setShowForm(false);
      setForm({ name: '', description: '', leaderId: '' });
    },
    onError: () => toast.error('Failed to create team.'),
  });

  const assignMember = useMutation({
    mutationFn: ({ teamId, userId }: { teamId: number; userId: number }) =>
      api.put(`/teams/${teamId}/member/${userId}`, {}),
    onSuccess: () => {
      toast.success('Member assigned to team!');
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setAssigningMember(false);
      setMemberForm({ userId: '', teamId: '' });
    },
    onError: () => toast.error('Failed to assign member.'),
  });

  const assignLeader = useMutation({
    mutationFn: ({ teamId, leaderId }: { teamId: number; leaderId: number }) =>
      api.put(`/teams/${teamId}/leader/${leaderId}`, {}),
    onSuccess: () => {
      toast.success('Leader assigned!');
      queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
    onError: () => toast.error('Failed to assign leader.'),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Team Management</h1>
          <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Create teams, assign leaders and members</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary" onClick={() => setAssigningMember(!assigningMember)}>
            Assign Member to Team
          </button>
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ New Team'}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card mb-8">
          <h2 className="text-lg font-semibold text-white mb-6">Create New Team</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Team Name</label>
              <input className="input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. Web Development Team" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Assign Leader (optional)</label>
              <select className="input" value={form.leaderId} onChange={e => setForm({...form, leaderId: e.target.value})}>
                <option value="">Select a leader</option>
                {leaders?.map((l: {id: number; fullName: string}) => (
                  <option key={l.id} value={l.id}>{l.fullName}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Description</label>
              <input className="input" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Team description" />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn-primary" onClick={() => createTeam.mutate({
              name: form.name,
              description: form.description,
              leaderId: form.leaderId ? parseInt(form.leaderId) : undefined
            })} disabled={createTeam.isPending}>
              {createTeam.isPending ? 'Creating...' : 'Create Team'}
            </button>
          </div>
        </div>
      )}

      {assigningMember && (
        <div className="card mb-8">
          <h2 className="text-lg font-semibold text-white mb-6">Assign Member to Team</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Member</label>
              <select className="input" value={memberForm.userId} onChange={e => setMemberForm({...memberForm, userId: e.target.value})}>
                <option value="">Select a member</option>
                {members?.map((m: {id: number; fullName: string}) => (
                  <option key={m.id} value={m.id}>{m.fullName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{color: '#94a3b8'}}>Team</label>
              <select className="input" value={memberForm.teamId} onChange={e => setMemberForm({...memberForm, teamId: e.target.value})}>
                <option value="">Select a team</option>
                {teams?.map((t: {id: number; name: string}) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button className="btn-secondary" onClick={() => setAssigningMember(false)}>Cancel</button>
            <button className="btn-primary" onClick={() => assignMember.mutate({
              teamId: parseInt(memberForm.teamId),
              userId: parseInt(memberForm.userId)
            })} disabled={assignMember.isPending}>
              {assignMember.isPending ? 'Assigning...' : 'Assign Member'}
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-6">
          {teams?.map((team: {id: number; name: string; description: string; leaderName: string; leaderId?: number; memberCount: number; totalWeight: number; status: string}) => {
            const color = team.status === 'Available' ? '#22c55e' : team.status === 'Moderate' ? '#f59e0b' : '#ef4444';
            return (
              <div key={team.id} className="card">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-white">{team.name}</h3>
                    <p className="text-xs mt-1" style={{color: '#94a3b8'}}>{team.description || 'No description'}</p>
                  </div>
                  <span style={{background: `${color}22`, color, padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 500}}>{team.status}</span>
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

                <div className="mt-3">
                  <label className="block text-xs font-medium mb-2" style={{color: '#94a3b8'}}>Change Leader</label>
                  <div className="flex gap-2">
                    <select
                      className="input"
                      style={{flex: 1, padding: '6px 10px', fontSize: '12px'}}
                      defaultValue={team.leaderId ?? ''}
                      onChange={e => {
                        if (e.target.value) assignLeader.mutate({ teamId: team.id, leaderId: parseInt(e.target.value) });
                      }}
                    >
                      <option value="">Select leader</option>
                      {leaders?.map((l: {id: number; fullName: string}) => (
                        <option key={l.id} value={l.id}>{l.fullName}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(!teams || teams.length === 0) && (
        <div className="card text-center py-16">
          <p className="text-white font-medium">No teams yet</p>
          <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Click "+ New Team" to create your first team</p>
        </div>
      )}
    </div>
  );
}