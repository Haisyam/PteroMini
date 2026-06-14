import { Shield, Palette } from 'lucide-react';
import env from '../config/env';

export default function SettingsPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-100">Settings</h2>
        <p className="text-sm text-zinc-500 mt-0.5">Panel configuration</p>
      </div>

      {/* App Info */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-medium text-zinc-400 flex items-center gap-2">
          <Shield className="w-4 h-4" /> App Information
        </h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-zinc-500">App Name</span>
            <span className="text-zinc-200">{env.APP_NAME}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">API URL</span>
            <span className="text-zinc-200 font-mono text-xs">{env.API_BASE_URL}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">Environment</span>
            <span className="text-zinc-200">{env.IS_DEV ? 'Development' : 'Production'}</span>
          </div>
        </div>
      </div>

      {/* Security Notice */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 space-y-3">
        <h3 className="text-sm font-medium text-zinc-400">Security Notes</h3>
        <ul className="space-y-2 text-xs text-zinc-500">
          <li className="flex items-start gap-2">
            <span className="text-emerald-400 mt-0.5">✓</span>
            Token disimpan di memory, bukan localStorage
          </li>
          <li className="flex items-start gap-2">
            <span className="text-emerald-400 mt-0.5">✓</span>
            Semua aksi sensitif dicatat di audit log
          </li>
          <li className="flex items-start gap-2">
            <span className="text-emerald-400 mt-0.5">✓</span>
            Command hanya melalui whitelist, tidak ada terminal bebas
          </li>
          <li className="flex items-start gap-2">
            <span className="text-emerald-400 mt-0.5">✓</span>
            File path divalidasi untuk mencegah traversal
          </li>
          <li className="flex items-start gap-2">
            <span className="text-emerald-400 mt-0.5">✓</span>
            Env secret di-mask secara default
          </li>
        </ul>
      </div>
    </div>
  );
}
