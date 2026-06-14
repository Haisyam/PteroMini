import { useState, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import { Save, X, Loader2 } from 'lucide-react';
import ActionButton from '../common/ActionButton';

/**
 * File editor wrapper untuk Monaco Editor.
 * Read-only log tidak menggunakan ini - hanya untuk file editing.
 */
export default function FileEditor({ filePath, content, onSave, onClose, saving = false }) {
  const [editorContent, setEditorContent] = useState(content || '');
  const [isDirty, setIsDirty] = useState(false);

  const handleChange = useCallback((value) => {
    setEditorContent(value || '');
    setIsDirty(true);
  }, []);

  const handleSave = () => {
    onSave?.(filePath, editorContent);
    setIsDirty(false);
  };

  // Detect language from file extension
  const getLanguage = (path) => {
    const ext = path?.split('.').pop()?.toLowerCase();
    const map = {
      js: 'javascript', jsx: 'javascript', mjs: 'javascript',
      ts: 'typescript', tsx: 'typescript',
      json: 'json', html: 'html', css: 'css',
      md: 'markdown', py: 'python', yml: 'yaml', yaml: 'yaml',
      sh: 'shell', bash: 'shell', xml: 'xml', sql: 'sql',
      env: 'plaintext', txt: 'plaintext', log: 'plaintext',
      gitignore: 'plaintext', dockerignore: 'plaintext',
    };
    return map[ext] || 'plaintext';
  };

  return (
    <div className="flex flex-col h-full border border-zinc-800 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm text-zinc-300 font-mono truncate">{filePath}</span>
          {isDirty && <span className="text-xs text-amber-400">• unsaved</span>}
        </div>
        <div className="flex items-center gap-2">
          <ActionButton variant="primary" size="sm" icon={Save} onClick={handleSave} loading={saving} disabled={!isDirty}>
            Save
          </ActionButton>
          {onClose && (
            <button onClick={onClose} className="p-1.5 rounded hover:bg-zinc-700 text-zinc-500 hover:text-zinc-300">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 min-h-[400px]">
        <Editor
          height="100%"
          language={getLanguage(filePath)}
          value={content}
          onChange={handleChange}
          theme="vs-dark"
          options={{
            fontSize: 13,
            fontFamily: "'JetBrains Mono', monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            lineNumbers: 'on',
            tabSize: 2,
            automaticLayout: true,
            padding: { top: 12 },
          }}
          loading={
            <div className="flex items-center justify-center h-full bg-zinc-950">
              <Loader2 className="w-6 h-6 text-violet-500 animate-spin" />
            </div>
          }
        />
      </div>
    </div>
  );
}
