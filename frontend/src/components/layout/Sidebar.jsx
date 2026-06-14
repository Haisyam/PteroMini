import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, Plus, Settings, LogOut, Activity, ChevronLeft } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import useUiStore from '../../store/uiStore';
import { cn } from '../../lib/cn';
import env from '../../config/env';
import ConfirmDialog from '../common/ConfirmDialog';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/projects/new', icon: Plus, label: 'New Project' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const { logout, user } = useAuth();
  const { sidebarOpen, toggleSidebar } = useUiStore();
  const navigate = useNavigate();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className={cn(
      'hidden lg:flex flex-col bg-zinc-950 border-r border-zinc-800 transition-all duration-300 h-screen sticky top-0',
      sidebarOpen ? 'w-64' : 'w-[72px]'
    )}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-zinc-800">
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
          <Activity className="w-4 h-4 text-white" />
        </div>
        {sidebarOpen && (
          <span className="font-semibold text-zinc-100 truncate">{env.APP_NAME}</span>
        )}
        <button
          onClick={toggleSidebar}
          className={cn(
            'ml-auto p-1.5 rounded-md hover:bg-zinc-800 text-zinc-500 transition-all',
            !sidebarOpen && 'rotate-180'
          )}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
              isActive
                ? 'bg-violet-500/15 text-violet-400 border border-violet-500/20'
                : 'text-zinc-400 hover:bg-zinc-800/80 hover:text-zinc-200'
            )}
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User Section */}
      <div className="px-3 py-4 border-t border-zinc-800">
        {sidebarOpen && user && (
          <div className="px-3 mb-3">
            <p className="text-sm font-medium text-zinc-300 truncate">{user.email}</p>
            <p className="text-xs text-zinc-600 capitalize">{user.role}</p>
          </div>
        )}
        <button
          onClick={() => setShowConfirm(true)}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:bg-red-500/10 hover:text-red-400 transition-all"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {sidebarOpen && <span>Logout</span>}
        </button>
      </div>

      <ConfirmDialog
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleLogout}
        title="Logout"
        message="Apakah Anda yakin ingin keluar dari panel?"
        confirmText="Ya, Logout"
        variant="danger"
      />
    </aside>
  );
}
