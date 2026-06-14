import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as fileService from '../services/fileService';

export function useFileList(slug, path = '.') {
  return useQuery({
    queryKey: ['files', slug, path],
    queryFn: async () => {
      const res = await fileService.listFiles(slug, path);
      return res.data;
    },
    enabled: !!slug,
  });
}

export function useFileContent(slug, path) {
  return useQuery({
    queryKey: ['fileContent', slug, path],
    queryFn: async () => {
      const res = await fileService.readFile(slug, path);
      return res.data;
    },
    enabled: !!slug && !!path,
  });
}

export function useFileMutations(slug) {
  const queryClient = useQueryClient();

  const invalidateFiles = () => {
    queryClient.invalidateQueries({ queryKey: ['files', slug] });
  };

  const writeFile = useMutation({
    mutationFn: ({ path, content }) => fileService.writeFile(slug, path, content),
    onSuccess: invalidateFiles,
  });

  const uploadFile = useMutation({
    mutationFn: ({ file, destPath }) => fileService.uploadFile(slug, file, destPath),
    onSuccess: invalidateFiles,
  });

  const createDir = useMutation({
    mutationFn: (path) => fileService.createDirectory(slug, path),
    onSuccess: invalidateFiles,
  });

  const rename = useMutation({
    mutationFn: ({ oldPath, newPath }) => fileService.renameFile(slug, oldPath, newPath),
    onSuccess: invalidateFiles,
  });

  const deleteFile = useMutation({
    mutationFn: (path) => fileService.deleteFile(slug, path),
    onSuccess: invalidateFiles,
  });

  const bulkDelete = useMutation({
    mutationFn: (paths) => fileService.bulkDeleteFiles(slug, paths),
    onSuccess: invalidateFiles,
  });

  const bulkMove = useMutation({
    mutationFn: ({ paths, destDir }) => fileService.bulkMoveFiles(slug, paths, destDir),
    onSuccess: invalidateFiles,
  });

  const extractArchive = useMutation({
    mutationFn: ({ path, destPath }) => fileService.extractFile(slug, path, destPath),
    onSuccess: invalidateFiles,
  });

  return { writeFile, uploadFile, createDir, rename, deleteFile, bulkDelete, bulkMove, extractArchive };
}
