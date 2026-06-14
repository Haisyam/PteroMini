import { useState } from 'react';
import { Eye, EyeOff, Plus, Trash2, Save } from 'lucide-react';
import ActionButton from '../common/ActionButton';

/**
 * Env editor dengan masked secrets.
 * JANGAN simpan secret di localStorage.
 * JANGAN log secret ke console.
 * Per CYBERSECURITY_Frontend.md section 9.
 */
export default function EnvEditor({ envVars = [], onSave, saving = false, readOnly = false }) {
  const [localVars, setLocalVars] = useState(envVars);
  const [revealedKeys, setRevealedKeys] = useState(new Set());

  const toggleReveal = (key) => {
    setRevealedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const updateVar = (index, field, value) => {
    setLocalVars((prev) => prev.map((v, i) => i === index ? { ...v, [field]: value } : v));
  };

  const addVar = () => {
    setLocalVars((prev) => [...prev, { key: '', value: '', isSecret: false }]);
  };

  const removeVar = (index) => {
    setLocalVars((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    onSave?.(localVars);
  };

  return (
    <div className="space-y-4">
      {/* Env List */}
      <div className="space-y-2">
        {localVars.map((v, i) => (
          <div key={i} className="flex items-center gap-2 group">
            <input
              type="text"
              value={v.key}
              onChange={(e) => updateVar(i, 'key', e.target.value)}
              placeholder="KEY"
              readOnly={readOnly}
              className="flex-1 min-w-0 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm font-mono text-zinc-300 placeholder:text-zinc-700 focus:border-violet-500/50 focus:outline-none"
            />
            <span className="text-zinc-700">=</span>
            <div className="flex-[2] relative">
              <input
                type={v.isSecret && !revealedKeys.has(v.key) ? 'password' : 'text'}
                value={v.value}
                onChange={(e) => updateVar(i, 'value', e.target.value)}
                placeholder="value"
                readOnly={readOnly}
                className="w-full px-3 py-2 pr-10 bg-zinc-900 border border-zinc-800 rounded-lg text-sm font-mono text-zinc-300 placeholder:text-zinc-700 focus:border-violet-500/50 focus:outline-none"
              />
              {v.isSecret && (
                <button
                  onClick={() => toggleReveal(v.key)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-600 hover:text-zinc-400"
                >
                  {revealedKeys.has(v.key) ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              )}
            </div>
            {!readOnly && (
              <button
                onClick={() => removeVar(i)}
                className="p-2 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Actions */}
      {!readOnly && (
        <div className="flex items-center gap-3 pt-2">
          <ActionButton variant="secondary" size="sm" icon={Plus} onClick={addVar}>
            Add Variable
          </ActionButton>
          <ActionButton variant="primary" size="sm" icon={Save} onClick={handleSave} loading={saving}>
            Save Changes
          </ActionButton>
        </div>
      )}

      {/* Warning */}
      <p className="text-xs text-amber-500/70">
        ⚠️ Env secret tidak disimpan di browser. Perubahan langsung dikirim ke backend.
      </p>
    </div>
  );
}
