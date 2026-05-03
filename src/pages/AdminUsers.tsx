import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import type { User } from '../types';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

function RoleBadge({ role }: { role: string }) {
  const colors: Record<string, string> = {
    Admin: '#ef4444',
    Leader: '#f59e0b',
    Member: '#6366f1',
  };
  return (
    <span style={{
      background: `${colors[role]}22`,
      color: colors[role] || '#6366f1',
      padding: '3px 10px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: 500
    }}>{role}</span>
  );
}

export default function AdminUsers() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newRole, setNewRole] = useState('');
  const [showInactive, setShowInactive] = useState(false);

  if (user?.role !== 'Admin') return <Navigate to="/dashboard" />;

  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await api.get('/users');
      return res.data;
    },
  });

  const updateRole = useMutation({
    mutationFn: ({ id, role }: { id: number; role: string }) =>
      api.put(`/users/${id}/role`, { role }),
    onSuccess: () => {
      toast.success('Role updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setEditingId(null);
    },
    onError: () => toast.error('Failed to update role.'),
  });

  const deactivate = useMutation({
    mutationFn: (id: number) => api.put(`/users/${id}/deactivate`, {}),
    onSuccess: () => {
      toast.success('User deactivated.');
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: () => toast.error('Cannot deactivate this user.'),
  });

  const reactivate = useMutation({
    mutationFn: (id: number) => api.put(`/users/${id}/reactivate`, {}),
    onSuccess: () => {
      toast.success('User reactivated.');
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: () => toast.error('Failed to reactivate user.'),
  });

  const activeUsers = users?.filter(u => u.isActive) ?? [];
  const inactiveUsers = users?.filter(u => !u.isActive) ?? [];
  const displayedUsers = showInactive ? users ?? [] : activeUsers;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">User Management</h1>
        <p className="text-sm mt-1" style={{color: '#94a3b8'}}>Manage all registered users and their roles</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="card" style={{borderLeft: '3px solid #6366f1'}}>
          <p className="text-sm font-medium" style={{color: '#94a3b8'}}>Total Users</p>
          <p className="text-3xl font-bold text-white mt-1">{users?.length ?? 0}</p>
        </div>
        <div className="card" style={{borderLeft: '3px solid #22c55e'}}>
          <p className="text-sm font-medium" style={{color: '#94a3b8'}}>Active</p>
          <p className="text-3xl font-bold text-white mt-1">{activeUsers.length}</p>
        </div>
        <div className="card" style={{borderLeft: '3px solid #ef4444'}}>
          <p className="text-sm font-medium" style={{color: '#94a3b8'}}>Inactive</p>
          <p className="text-3xl font-bold text-white mt-1">{inactiveUsers.length}</p>
        </div>
        <div className="card" style={{borderLeft: '3px solid #f59e0b'}}>
          <p className="text-sm font-medium" style={{color: '#94a3b8'}}>Leaders</p>
          <p className="text-3xl font-bold text-white mt-1">{users?.filter(u => u.role === 'Leader').length ?? 0}</p>
        </div>
      </div>

      <div className="flex justify-end mb-4">
        <button
          className={showInactive ? 'btn-primary' : 'btn-secondary'}
          onClick={() => setShowInactive(!showInactive)}
        >
          {showInactive ? 'Hide Inactive Users' : 'Show Inactive Users'}
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="card">
          <table style={{width: '100%', borderCollapse: 'collapse'}}>
            <thead>
              <tr style={{borderBottom: '1px solid #2e3148'}}>
                {['User', 'Email', 'Status', 'Role', 'Actions'].map(h => (
                  <th key={h} style={{padding: '12px 16px', textAlign: 'left', color: '#94a3b8', fontSize: '12px', fontWeight: 500}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayedUsers?.map(u => (
                <tr key={u.id} style={{
                  borderBottom: '1px solid #2e3148',
                  opacity: u.isActive ? 1 : 0.5
                }}>
                  <td style={{padding: '14px 16px'}}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold"
                        style={{background: u.isActive ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : '#2e3148'}}>
                        {u.fullName.charAt(0)}
                      </div>
                      <p className="text-sm font-medium text-white">{u.fullName}</p>
                    </div>
                  </td>
                  <td style={{padding: '14px 16px'}}>
                    <p className="text-sm" style={{color: '#94a3b8'}}>{u.email}</p>
                  </td>
                  <td style={{padding: '14px 16px'}}>
                    <span style={{
                      background: u.isActive ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                      color: u.isActive ? '#22c55e' : '#ef4444',
                      padding: '3px 10px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: 500
                    }}>{u.isActive ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td style={{padding: '14px 16px'}}>
                    {editingId === u.id ? (
                      <select
                        className="input"
                        style={{width: 'auto', padding: '4px 8px', fontSize: '12px'}}
                        value={newRole}
                        onChange={e => setNewRole(e.target.value)}
                      >
                        {['Admin', 'Leader', 'Member'].map(r => (
                          <option key={r}>{r}</option>
                        ))}
                      </select>
                    ) : (
                      <RoleBadge role={u.role} />
                    )}
                  </td>
                  <td style={{padding: '14px 16px'}}>
                    <div className="flex gap-2">
                      {editingId === u.id ? (
                        <>
                          <button className="btn-primary" style={{padding: '4px 12px', fontSize: '12px'}}
                            onClick={() => updateRole.mutate({ id: u.id, role: newRole })}>
                            Save
                          </button>
                          <button className="btn-secondary" style={{padding: '4px 12px', fontSize: '12px'}}
                            onClick={() => setEditingId(null)}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          {u.isActive && u.id !== user?.id && (
                            <button className="btn-secondary" style={{padding: '4px 12px', fontSize: '12px'}}
                              onClick={() => { setEditingId(u.id); setNewRole(u.role); }}>
                              Edit Role
                            </button>
                          )}
                          {u.id !== user?.id && (
                            u.isActive ? (
                              <button
                                style={{padding: '4px 12px', fontSize: '12px', background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: 500}}
                                onClick={() => deactivate.mutate(u.id)}
                              >
                                Deactivate
                              </button>
                            ) : (
                              <button
                                style={{padding: '4px 12px', fontSize: '12px', background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: 500}}
                                onClick={() => reactivate.mutate(u.id)}
                              >
                                Reactivate
                              </button>
                            )
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}