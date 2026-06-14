import { useState } from 'react';
import { Folder, File, ChevronRight, FolderPlus, FilePlus, Upload, Trash2, Edit3, Archive } from 'lucide-react';
import { cn } from '../../lib/cn';
import ActionButton from '../common/ActionButton';

export default function FileTree({ files = [], currentPath = '.', onNavigate, onFileSelect, onRefresh, actions, selectedItems = [], onSelectionChange }) {
  const [selectedFile, setSelectedFile] = useState(null);

  const handleClick = (item) => {
    if (item.type === 'directory') {
      const newPath = currentPath === '.' ? item.name : `${currentPath}/${item.name}`;
      onNavigate?.(newPath);
    } else {
      setSelectedFile(item.name);
      const filePath = currentPath === '.' ? item.name : `${currentPath}/${item.name}`;
      onFileSelect?.(filePath, item);
    }
  };

  // Breadcrumb
  const pathParts = currentPath === '.' ? [] : currentPath.split('/');

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      onSelectionChange?.(files.map(f => f.name));
    } else {
      onSelectionChange?.([]);
    }
  };

  const handleSelectItem = (name, checked) => {
    if (checked) {
      onSelectionChange?.([...selectedItems, name]);
    } else {
      onSelectionChange?.(selectedItems.filter(item => item !== name));
    }
  };

  const allSelected = files.length > 0 && selectedItems.length === files.length;
  const someSelected = selectedItems.length > 0 && selectedItems.length < files.length;

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {/* Breadcrumb & Select All */}
        <div className="flex items-center gap-2 text-sm text-zinc-400 overflow-x-auto">
          {onSelectionChange && files.length > 0 && (
            <input 
              type="checkbox" 
              className="rounded border-zinc-700 bg-zinc-800 checked:bg-violet-500 checked:border-violet-500 mr-1"
              checked={allSelected}
              ref={el => { if (el) el.indeterminate = someSelected; }}
              onChange={handleSelectAll}
            />
          )}
          <button onClick={() => onNavigate?.('.')} className="hover:text-violet-400 transition-colors font-mono">
            root
          </button>
          {pathParts.map((part, i) => (
            <span key={i} className="flex items-center gap-1">
              <ChevronRight className="w-3 h-3 text-zinc-600" />
              <button
                onClick={() => onNavigate?.(pathParts.slice(0, i + 1).join('/'))}
                className="hover:text-violet-400 transition-colors font-mono"
              >
                {part}
              </button>
            </span>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {actions?.onCreateFile && (
            <ActionButton variant="ghost" size="sm" icon={FilePlus} onClick={actions.onCreateFile}>
              File
            </ActionButton>
          )}
          {actions?.onCreateFolder && (
            <ActionButton variant="ghost" size="sm" icon={FolderPlus} onClick={actions.onCreateFolder}>
              Folder
            </ActionButton>
          )}
          {actions?.onUpload && (
            <ActionButton variant="ghost" size="sm" icon={Upload} onClick={actions.onUpload}>
              Upload
            </ActionButton>
          )}
        </div>
      </div>

      {/* File List */}
      <div className="border border-zinc-800 rounded-lg overflow-hidden divide-y divide-zinc-800/50">
        {/* Go up */}
        {currentPath !== '.' && (
          <button
            onClick={() => {
              const parent = pathParts.slice(0, -1).join('/') || '.';
              onNavigate?.(parent);
            }}
            className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-zinc-800/50 text-sm text-zinc-400 transition-colors"
          >
            <Folder className="w-4 h-4" />
            <span>..</span>
          </button>
        )}

        {/* Files & Folders */}
        {files
          .sort((a, b) => {
            if (a.type === 'directory' && b.type !== 'directory') return -1;
            if (a.type !== 'directory' && b.type === 'directory') return 1;
            return a.name.localeCompare(b.name);
          })
          .map((item) => (
            <div
              key={item.name}
              className={cn(
                'flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-800/50 cursor-pointer transition-colors group',
                selectedFile === item.name && 'bg-violet-500/10 border-l-2 border-violet-500'
              )}
              onClick={() => handleClick(item)}
            >
              {onSelectionChange && (
                <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                  <input 
                    type="checkbox" 
                    className="rounded border-zinc-700 bg-zinc-800 checked:bg-violet-500 checked:border-violet-500 mr-2"
                    checked={selectedItems.includes(item.name)}
                    onChange={(e) => handleSelectItem(item.name, e.target.checked)}
                  />
                </div>
              )}
              {item.type === 'directory' ? (
                <Folder className="w-4 h-4 text-violet-400 flex-shrink-0" />
              ) : (
                <File className="w-4 h-4 text-zinc-500 flex-shrink-0" />
              )}
              <span className="text-sm text-zinc-300 font-mono truncate flex-1">{item.name}</span>
              {item.size !== null && item.size !== undefined && (
                <span className="text-xs text-zinc-600 flex-shrink-0">
                  {item.size > 1024 ? `${(item.size / 1024).toFixed(1)}KB` : `${item.size}B`}
                </span>
              )}
              {/* Hover actions */}
              <div className="hidden group-hover:flex items-center gap-1">
                {/* Extract button for .zip files */}
                {actions?.onExtract && item.type !== 'directory' && /\.zip$/i.test(item.name) && (
                  <button
                    onClick={(e) => { e.stopPropagation(); actions.onExtract(item); }}
                    className="p-1 rounded hover:bg-violet-500/20 text-zinc-500 hover:text-violet-400"
                    title="Extract archive"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                )}
                {actions?.onRename && (
                  <button
                    onClick={(e) => { e.stopPropagation(); actions.onRename(item); }}
                    className="p-1 rounded hover:bg-zinc-700 text-zinc-500 hover:text-zinc-300"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                )}
                {actions?.onDelete && (
                  <button
                    onClick={(e) => { e.stopPropagation(); actions.onDelete(item); }}
                    className="p-1 rounded hover:bg-red-500/20 text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}

        {files.length === 0 && (
          <div className="px-4 py-8 text-center text-sm text-zinc-600">Folder kosong</div>
        )}
      </div>
    </div>
  );
}
