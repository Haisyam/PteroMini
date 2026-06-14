import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, FolderPlus } from 'lucide-react';
import { createProject } from '../services/projectService';
import ActionButton from '../components/common/ActionButton';
import { isValidSlug } from '../lib/validators';

export default function NewProjectPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    entryPoint: 'server.js',
  });
  const [errors, setErrors] = useState({});

  const mutation = useMutation({
    mutationFn: (data) => createProject(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate(`/projects/${res.data?.slug || form.slug}`);
    },
  });

  // Auto-generate slug dari name
  const handleNameChange = (e) => {
    const name = e.target.value;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    setForm({ ...form, name, slug });
    setErrors({});
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Nama wajib diisi';
    if (!form.slug.trim()) errs.slug = 'Slug wajib diisi';
    else if (!isValidSlug(form.slug)) errs.slug = 'Slug hanya boleh huruf kecil, angka, dan dash';
    if (!form.entryPoint.trim()) errs.entryPoint = 'Entry point wajib diisi';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    mutation.mutate(form);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back */}
      <button
        onClick={() => navigate('/projects')}
        className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Projects
      </button>

      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-zinc-100">Create New Project</h2>
        <p className="text-sm text-zinc-500 mt-0.5">Setup project baru untuk dikelola via PM2</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 space-y-5">
        {mutation.error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400">
            {mutation.error.message || 'Gagal membuat project'}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-1.5">Project Name *</label>
          <input
            type="text"
            value={form.name}
            onChange={handleNameChange}
            placeholder="My Awesome App"
            className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 rounded-xl text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-violet-500/50 focus:outline-none"
          />
          {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-1.5">Slug *</label>
          <input
            type="text"
            value={form.slug}
            onChange={(e) => { setForm({ ...form, slug: e.target.value }); setErrors({}); }}
            placeholder="my-awesome-app"
            className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 rounded-xl text-sm text-zinc-200 font-mono placeholder:text-zinc-600 focus:border-violet-500/50 focus:outline-none"
          />
          {errors.slug && <p className="text-xs text-red-400 mt-1">{errors.slug}</p>}
          <p className="text-xs text-zinc-600 mt-1">Huruf kecil, angka, dan dash saja</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-1.5">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Deskripsi project (opsional)"
            rows={3}
            className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 rounded-xl text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-violet-500/50 focus:outline-none resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-1.5">Entry Point</label>
          <input
            type="text"
            value={form.entryPoint}
            onChange={(e) => setForm({ ...form, entryPoint: e.target.value })}
            placeholder="server.js"
            className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 rounded-xl text-sm text-zinc-200 font-mono placeholder:text-zinc-600 focus:border-violet-500/50 focus:outline-none"
          />
          {errors.entryPoint && <p className="text-xs text-red-400 mt-1">{errors.entryPoint}</p>}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <ActionButton variant="secondary" onClick={() => navigate('/projects')}>
            Cancel
          </ActionButton>
          <ActionButton variant="primary" icon={FolderPlus} loading={mutation.isPending} type="submit">
            Create Project
          </ActionButton>
        </div>
      </form>
    </div>
  );
}
