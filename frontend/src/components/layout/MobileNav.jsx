import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { X, LayoutDashboard, FolderKanban, Plus, Settings, LogOut, Activity } from 'lucide-react';
import useUiStore from '../../store/uiStore';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../lib/cn';
import env from '../../config/env';
import ConfirmDialog from '../common/ConfirmDialog';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/projects/new', icon: Plus, label: 'New Project' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function MobileNav() {
  const { mobileMenuOpen, closeMobileMenu } = useUiStore();
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleLogout = async () => {
    closeMobileMenu();
    await logout();
    navigate('/login');
  };

  if (!mobileMenuOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeMobileMenu} />

      {/* Drawer */}
      <div className="absolute inset-y-0 left-0 w-72 bg-zinc-950 border-r border-zinc-800 flex flex-col animate-in slide-in-from-left duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-zinc-100">{env.APP_NAME}</span>
          </div>
          <button onClick={closeMobileMenu} className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeMobileMenu}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                isActive
                  ? 'bg-violet-500/15 text-violet-400 border border-violet-500/20'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="px-3 py-4 border-t border-zinc-800">
          {user && (
            <div className="px-3 mb-3">
              <p className="text-sm font-medium text-zinc-300 truncate">{user.email}</p>
              <p className="text-xs text-zinc-600 capitalize">{user.role}</p>
            </div>
          )}
          <button
            onClick={() => setShowConfirm(true)}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-zinc-400 hover:bg-red-500/10 hover:text-red-400 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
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
    </div>
  );
}
