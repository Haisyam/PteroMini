import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Save } from 'lucide-react';
import ActionButton from '../../common/ActionButton';
import ConfirmDialog from '../../common/ConfirmDialog';

export default function SettingsTab({ project, onUpdate, onDelete, updating, deleting }) {
  const navigate = useNavigate();
  const [name, setName] = useState(project?.name || '');
  const [description, setDescription] = useState(project?.description || '');
  const [entryPoint, setEntryPoint] = useState(project?.entry_point || 'server.js');
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const handleSave = () => {
    onUpdate?.({ name, description, entryPoint });
  };

  const handleDelete = async () => {
    await onDelete?.();
    navigate('/projects');
  };

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Update Metadata */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-zinc-400">Project Settings</h3>

        <div>
          <label className="block text-xs text-zinc-500 mb-1.5">Project Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-200 focus:border-violet-500/50 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-500 mb-1.5">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-200 focus:border-violet-500/50 focus:outline-none resize-none"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-500 mb-1.5">Entry Point</label>
          <input
            type="text"
            value={entryPoint}
            onChange={(e) => setEntryPoint(e.target.value)}
            className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-sm font-mono text-zinc-200 focus:border-violet-500/50 focus:outline-none"
          />
        </div>

        <ActionButton variant="primary" icon={Save} onClick={handleSave} loading={updating}>
          Save Changes
        </ActionButton>
      </div>

      {/* Danger Zone */}
      <div className="border border-red-500/20 rounded-xl p-5 bg-red-500/5">
        <h3 className="text-sm font-medium text-red-400 mb-2">Danger Zone</h3>
        <p className="text-xs text-zinc-500 mb-4">
          Menghapus project akan menghapus semua file dan konfigurasi. Aksi ini tidak dapat dibatalkan.
        </p>
        <ActionButton variant="danger" icon={Trash2} onClick={() => setDeleteConfirm(true)}>
          Delete Project
        </ActionButton>
      </div>

      <ConfirmDialog
        open={deleteConfirm}
        onClose={() => setDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Hapus Project?"
        message={`Project "${project?.name}" akan dihapus secara permanen beserta semua file dan konfigurasi PM2.`}
        confirmText="Ya, Hapus Permanen"
        loading={deleting}
      />
    </div>
  );
}
