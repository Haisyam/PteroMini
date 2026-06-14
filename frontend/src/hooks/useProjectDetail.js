import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as projectService from '../services/projectService';
import * as commandService from '../services/commandService';

export function useProjectDetail(slug) {
  const queryClient = useQueryClient();

  const project = useQuery({
    queryKey: ['project', slug],
    queryFn: async () => {
      const res = await projectService.getProject(slug);
      return res.data;
    },
    enabled: !!slug,
  });

  const pm2Status = useQuery({
    queryKey: ['pm2Status', slug],
    queryFn: async () => {
      const res = await projectService.getProjectPm2Status(slug);
      return res.data;
    },
    enabled: !!slug,
    refetchInterval: 10000,
  });

  const updateMutation = useMutation({
    mutationFn: (updates) => projectService.updateProject(slug, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', slug] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => projectService.deleteProject(slug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const runCommand = useMutation({
    mutationFn: async (commandKey) => {
      const handlers = {
        install: () => commandService.runInstall(slug),
        build: () => commandService.runBuild(slug),
        start: () => commandService.pm2Start(slug),
        stop: () => commandService.pm2Stop(slug),
        restart: () => commandService.pm2Restart(slug),
        delete: () => commandService.pm2Delete(slug),
      };
      const handler = handlers[commandKey];
      if (!handler) throw new Error(`Command "${commandKey}" tidak diizinkan`);
      return handler();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pm2Status', slug] });
      queryClient.invalidateQueries({ queryKey: ['project', slug] });
    },
  });

  return {
    project,
    pm2Status,
    updateProject: updateMutation,
    deleteProject: deleteMutation,
    runCommand,
  };
}
