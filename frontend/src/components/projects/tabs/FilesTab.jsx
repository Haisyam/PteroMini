import { useState, useCallback } from 'react';
import FileTree from '../../files/FileTree';
import FileEditor from '../../files/FileEditor';
import ConfirmDialog from '../../common/ConfirmDialog';
import ErrorState from '../../common/ErrorState';
import SkeletonLoader from '../../common/SkeletonLoader';
import { useFileList, useFileContent, useFileMutations } from '../../../hooks/useFiles';
import { isValidPath } from '../../../lib/validators';

export default function FilesTab({ slug }) {
  const [currentPath, setCurrentPath] = useState('.');
  const [editingFile, setEditingFile] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [extractTarget, setExtractTarget] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);
  const [newName, setNewName] = useState('');
  const [showCreateFile, setShowCreateFile] = useState(false);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [createName, setCreateName] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [showBulkDelete, setShowBulkDelete] = useState(false);
  const [showBulkMove, setShowBulkMove] = useState(false);
  const [bulkMoveDest, setBulkMoveDest] = useState('');

  const { data: files, isLoading, error, refetch } = useFileList(slug, currentPath);
  const fileContent = useFileContent(slug, editingFile);
  const { writeFile, createDir, rename, deleteFile, uploadFile, extractArchive, bulkDelete, bulkMove } = useFileMutations(slug);

  const handleNavigate = useCallback((path) => {
    if (!isValidPath(path) && path !== '.') return;
    setCurrentPath(path);
    setEditingFile(null);
    setSelectedItems([]); // Reset selection on navigate
  }, []);

  const handleFileSelect = useCallback((path) => {
    if (!isValidPath(path)) return;
    setEditingFile(path);
  }, []);

  const handleSave = useCallback(async (path, content) => {
    await writeFile.mutateAsync({ path, content });
  }, [writeFile]);

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;
    const path = currentPath === '.' ? deleteTarget.name : `${currentPath}/${deleteTarget.name}`;
    await deleteFile.mutateAsync(path);
    setDeleteTarget(null);
    refetch();
  }, [deleteTarget, currentPath, deleteFile, refetch]);

  const handleRename = useCallback(async () => {
    if (!renameTarget || !newName) return;
    const oldPath = currentPath === '.' ? renameTarget.name : `${currentPath}/${renameTarget.name}`;
    const newPath = currentPath === '.' ? newName : `${currentPath}/${newName}`;
    if (!isValidPath(newPath)) return;
    await rename.mutateAsync({ oldPath, newPath });
    setRenameTarget(null);
    setNewName('');
    refetch();
  }, [renameTarget, newName, currentPath, rename, refetch]);

  const handleCreateFile = useCallback(async () => {
    if (!createName) return;
    const path = currentPath === '.' ? createName : `${currentPath}/${createName}`;
    if (!isValidPath(path)) return;
    await writeFile.mutateAsync({ path, content: '' });
    setShowCreateFile(false);
    setCreateName('');
    refetch();
  }, [createName, currentPath, writeFile, refetch]);

  const handleCreateFolder = useCallback(async () => {
    if (!createName) return;
    const path = currentPath === '.' ? createName : `${currentPath}/${createName}`;
    if (!isValidPath(path)) return;
    await createDir.mutateAsync(path);
    setShowCreateFolder(false);
    setCreateName('');
    refetch();
  }, [createName, currentPath, createDir, refetch]);

  const handleUpload = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = async (e) => {
      const file = e.target.files?.[0];
      if (file) {
        await uploadFile.mutateAsync({ file, destPath: currentPath });
        refetch();
      }
    };
    input.click();
  }, [currentPath, uploadFile, refetch]);

  const handleExtract = useCallback(async () => {
    if (!extractTarget) return;
    const filePath = currentPath === '.' ? extractTarget.name : `${currentPath}/${extractTarget.name}`;
    await extractArchive.mutateAsync({ path: filePath, destPath: currentPath });
    setExtractTarget(null);
    refetch();
  }, [extractTarget, currentPath, extractArchive, refetch]);

  const handleBulkDelete = useCallback(async () => {
    if (selectedItems.length === 0) return;
    const paths = selectedItems.map(name => currentPath === '.' ? name : `${currentPath}/${name}`);
    await bulkDelete.mutateAsync(paths);
    setShowBulkDelete(false);
    setSelectedItems([]);
    refetch();
  }, [selectedItems, currentPath, bulkDelete, refetch]);

  const handleBulkMove = useCallback(async () => {
    if (selectedItems.length === 0) return;
    const dest = bulkMoveDest || '/';
    const paths = selectedItems.map(name => currentPath === '.' ? name : `${currentPath}/${name}`);
    await bulkMove.mutateAsync({ paths, destDir: dest });
    setShowBulkMove(false);
    setBulkMoveDest('');
    setSelectedItems([]);
    refetch();
  }, [selectedItems, currentPath, bulkMoveDest, bulkMove, refetch]);

  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  return (
    <div className="space-y-4">
      {/* Create file/folder dialogs */}
      {(showCreateFile || showCreateFolder) && (
        <div className="flex items-center gap-2 p-3 bg-zinc-900 border border-zinc-800 rounded-lg">
          <input
            type="text"
            value={createName}
            onChange={(e) => setCreateName(e.target.value)}
            placeholder={showCreateFile ? 'filename.js' : 'folder-name'}
            className="flex-1 px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-sm font-mono text-zinc-300 focus:border-violet-500/50 focus:outline-none"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') showCreateFile ? handleCreateFile() : handleCreateFolder();
              if (e.key === 'Escape') { setShowCreateFile(false); setShowCreateFolder(false); setCreateName(''); }
            }}
          />
          <button onClick={showCreateFile ? handleCreateFile : handleCreateFolder} className="px-3 py-1.5 bg-violet-600 text-white text-sm rounded hover:bg-violet-500">Create</button>
          <button onClick={() => { setShowCreateFile(false); setShowCreateFolder(false); setCreateName(''); }} className="px-3 py-1.5 text-zinc-400 text-sm">Cancel</button>
        </div>
      )}

      {/* Rename dialog */}
      {renameTarget && (
        <div className="flex items-center gap-2 p-3 bg-zinc-900 border border-zinc-800 rounded-lg">
          <span className="text-sm text-zinc-500">Rename:</span>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={renameTarget.name}
            className="flex-1 px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-sm font-mono text-zinc-300 focus:border-violet-500/50 focus:outline-none"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRename();
              if (e.key === 'Escape') { setRenameTarget(null); setNewName(''); }
            }}
          />
          <button onClick={handleRename} className="px-3 py-1.5 bg-violet-600 text-white text-sm rounded hover:bg-violet-500">Rename</button>
          <button onClick={() => { setRenameTarget(null); setNewName(''); }} className="px-3 py-1.5 text-zinc-400 text-sm">Cancel</button>
        </div>
      )}

      {/* Bulk Action Toolbar */}
      {selectedItems.length > 0 && (
        <div className="flex items-center gap-3 p-3 bg-violet-500/10 border border-violet-500/20 rounded-lg animate-in fade-in zoom-in-95">
          <span className="text-sm font-medium text-violet-300">{selectedItems.length} item dipilih</span>
          <div className="flex items-center gap-2 ml-auto">
            <button 
              onClick={() => {
                setBulkMoveDest(currentPath === '.' ? '/' : `/${currentPath}`);
                setShowBulkMove(true);
              }} 
              className="px-3 py-1.5 bg-violet-600 text-white text-sm rounded hover:bg-violet-500 transition-colors"
            >
              Move
            </button>
            <button onClick={() => setShowBulkDelete(true)} className="px-3 py-1.5 bg-red-500/20 text-red-400 text-sm rounded hover:bg-red-500/30 transition-colors">Delete</button>
            <button onClick={() => setSelectedItems([])} className="px-3 py-1.5 text-zinc-400 text-sm hover:text-zinc-300">Batal</button>
          </div>
        </div>
      )}

      {/* Move Dialog */}
      {showBulkMove && (
        <div className="flex items-center gap-2 p-3 bg-zinc-900 border border-zinc-800 rounded-lg">
          <span className="text-sm text-zinc-500">Pindah ke:</span>
          <input
            type="text"
            value={bulkMoveDest}
            onChange={(e) => setBulkMoveDest(e.target.value)}
            placeholder="Folder tujuan (contoh: src/components)"
            className="flex-1 px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-sm font-mono text-zinc-300 focus:border-violet-500/50 focus:outline-none"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleBulkMove();
              if (e.key === 'Escape') { setShowBulkMove(false); setBulkMoveDest(''); }
            }}
          />
          <button onClick={handleBulkMove} className="px-3 py-1.5 bg-violet-600 text-white text-sm rounded hover:bg-violet-500">Pindahkan</button>
          <button onClick={() => { setShowBulkMove(false); setBulkMoveDest(''); }} className="px-3 py-1.5 text-zinc-400 text-sm">Cancel</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" style={{ minHeight: '500px' }}>
        {/* File Tree */}
        <div>
          {isLoading ? (
            <SkeletonLoader count={8} className="h-10" />
          ) : (
            <FileTree
              files={files || []}
              currentPath={currentPath}
              onNavigate={handleNavigate}
              onFileSelect={handleFileSelect}
              selectedItems={selectedItems}
              onSelectionChange={setSelectedItems}
              actions={{
                onCreateFile: () => setShowCreateFile(true),
                onCreateFolder: () => setShowCreateFolder(true),
                onUpload: handleUpload,
                onExtract: (item) => setExtractTarget(item),
                onRename: (item) => { setRenameTarget(item); setNewName(item.name); },
                onDelete: (item) => setDeleteTarget(item),
              }}
            />
          )}
        </div>

        {/* File Editor */}
        <div>
          {editingFile ? (
            <FileEditor
              filePath={editingFile}
              content={fileContent.data?.content || ''}
              onSave={handleSave}
              onClose={() => setEditingFile(null)}
              saving={writeFile.isPending}
            />
          ) : (
            <div className="flex items-center justify-center h-full border border-zinc-800 rounded-lg bg-zinc-900/30">
              <p className="text-sm text-zinc-600">Pilih file untuk diedit</p>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus File/Folder?"
        message={`Anda akan menghapus "${deleteTarget?.name}". Aksi ini tidak dapat dibatalkan.`}
        confirmText="Ya, Hapus"
        loading={deleteFile.isPending}
      />

      <ConfirmDialog
        open={!!extractTarget}
        onClose={() => setExtractTarget(null)}
        onConfirm={handleExtract}
        title="Extract Archive?"
        message={`File "${extractTarget?.name}" akan diekstrak ke folder saat ini. File yang sudah ada akan ditimpa.`}
        confirmText="Ya, Extract"
        variant="primary"
        loading={extractArchive.isPending}
      />

      <ConfirmDialog
        open={showBulkDelete}
        onClose={() => setShowBulkDelete(false)}
        onConfirm={handleBulkDelete}
        title="Hapus Banyak File/Folder?"
        message={`Anda akan menghapus ${selectedItems.length} item yang dipilih. Aksi ini tidak dapat dibatalkan.`}
        confirmText="Ya, Hapus Semua"
        loading={bulkDelete.isPending}
      />
    </div>
  );
}
