import { type ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import type { Notification } from '../types';
import toast from 'react-hot-toast';

interface LayoutProps {
  children: ReactNode;
}

const navItems = [
  { path: '/dashboard', label: 'Dashboard', roles: ['Admin', 'Leader', 'Member'], icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  )},
  { path: '/admin-overview', label: 'System Overview', roles: ['Admin'], icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/>
    </svg>
  )},
  { path: '/tasks', label: 'All Tasks', roles: ['Admin'], icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
    </svg>
  )},
  { path: '/tasks', label: 'Tasks', roles: ['Leader'], icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
    </svg>
  )},
  { path: '/my-tasks', label: 'My Tasks', roles: ['Member'], icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
    </svg>
  )},
  { path: '/members', label: 'My Team', roles: ['Leader'], icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
    </svg>
  )},
  { path: '/analytics', label: 'Analytics', roles: ['Admin', 'Leader'], icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
    </svg>
  )},
  { path: '/change-requests', label: 'Requests', roles: ['Admin', 'Leader', 'Member'], icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  )},
  { path: '/announcements', label: 'Announcements', roles: ['Admin', 'Leader'], icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 17H2a3 3 0 000 6h20a3 3 0 000-6z"/><path d="M22 11V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10"/>
    </svg>
  )},
  { path: '/admin/teams', label: 'Team Management', roles: ['Admin'], icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
    </svg>
  )},
  { path: '/admin/users', label: 'User Management', roles: ['Admin'], icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
      <line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>
    </svg>
  )},
];

export default function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const queryClient = useQueryClient();

  const { data: notifications } = useQuery<Notification[]>({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await api.get('/notifications');
      return res.data;
    },
    refetchInterval: 30000,
  });

  const markAsRead = useMutation({
    mutationFn: (id: number) => api.put(`/notifications/${id}/read`, {}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const unreadCount = notifications?.filter(n => !n.isRead).length ?? 0;

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen" style={{background: '#0f1117'}}>
      <aside
        className="flex flex-col transition-all duration-300"
        style={{
          width: collapsed ? '70px' : '240px',
          background: '#1a1d27',
          borderRight: '1px solid #2e3148',
          position: 'fixed',
          height: '100vh',
          zIndex: 100
        }}
      >
        <div className="flex items-center justify-between p-4" style={{borderBottom: '1px solid #2e3148'}}>
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{background: 'linear-gradient(135deg, #6366f1, #8b5cf6)'}}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                  <path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
                </svg>
              </div>
              <span className="font-bold text-white text-sm">WorkBalance</span>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="p-1 rounded" style={{color: '#94a3b8'}}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.filter(item => item.roles.includes(user?.role ?? '')).map(item => (
            <Link
              key={item.path + item.label}
              to={item.path}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200"
              style={{
                color: location.pathname === item.path ? '#6366f1' : '#94a3b8',
                background: location.pathname === item.path ? 'rgba(99,102,241,0.1)' : 'transparent',
                textDecoration: 'none'
              }}
            >
              {item.icon}
              {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-3" style={{borderTop: '1px solid #2e3148'}}>
          {!collapsed && (
            <div className="mb-3 px-3 py-2 rounded-lg" style={{background: '#222536'}}>
              <p className="text-xs font-medium text-white truncate">{user?.fullName}</p>
              <p className="text-xs" style={{color: '#94a3b8'}}>{user?.role}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg w-full transition-all"
            style={{color: '#ef4444', background: 'transparent'}}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
              <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            {!collapsed && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      <main
        className="flex-1 transition-all duration-300"
        style={{marginLeft: collapsed ? '70px' : '240px'}}
      >
        <header className="flex items-center justify-between px-8 py-4" style={{borderBottom: '1px solid #2e3148', background: '#1a1d27'}}>
          <div>
            <p className="text-sm font-medium text-white">{navItems.find(n => n.path === location.pathname)?.label ?? 'WorkBalance'}</p>
            <p className="text-xs" style={{color: '#94a3b8'}}>Welcome back, {user?.fullName}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 rounded-lg transition-all"
                style={{background: '#222536', color: '#94a3b8'}}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 01-3.46 0"/>
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs font-bold text-white flex items-center justify-center"
                    style={{background: '#ef4444'}}>
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl shadow-xl z-50"
                  style={{background: '#1a1d27', border: '1px solid #2e3148', top: '100%'}}>
                  <div className="flex items-center justify-between p-4" style={{borderBottom: '1px solid #2e3148'}}>
                    <p className="text-sm font-semibold text-white">Notifications</p>
                    {unreadCount > 0 && <span className="text-xs" style={{color: '#6366f1'}}>{unreadCount} unread</span>}
                  </div>
                  <div style={{maxHeight: '300px', overflowY: 'auto'}}>
                    {notifications?.length === 0 && (
                      <div className="p-4 text-center">
                        <p className="text-sm" style={{color: '#94a3b8'}}>No notifications</p>
                      </div>
                    )}
                    {notifications?.map(n => (
                      <div
                        key={n.id}
                        className="p-4 cursor-pointer transition-all"
                        style={{
                          borderBottom: '1px solid #2e3148',
                          background: n.isRead ? 'transparent' : 'rgba(99,102,241,0.05)'
                        }}
                        onClick={() => !n.isRead && markAsRead.mutate(n.id)}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                            style={{background: n.isRead ? '#2e3148' : '#6366f1'}} />
                          <div>
                            <p className="text-sm text-white">{n.message}</p>
                            <p className="text-xs mt-1" style={{color: '#94a3b8'}}>
                              {new Date(n.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold"
              style={{background: 'linear-gradient(135deg, #6366f1, #8b5cf6)'}}>
              {user?.fullName.charAt(0)}
            </div>
          </div>
        </header>

        <div style={{padding: '32px'}}>
          {children}
        </div>
      </main>
    </div>
  );
}