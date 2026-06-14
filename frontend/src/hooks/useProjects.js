import { useQuery } from '@tanstack/react-query';
import * as projectService from '../services/projectService';

export function useProjects() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const res = await projectService.getProjects();
      return res.data;
    },
  });
}

export function useProject(slug) {
  return useQuery({
    queryKey: ['project', slug],
    queryFn: async () => {
      const res = await projectService.getProject(slug);
      return res.data;
    },
    enabled: !!slug,
  });
}

export function usePm2Status(slug) {
  return useQuery({
    queryKey: ['pm2Status', slug],
    queryFn: async () => {
      const res = await projectService.getProjectPm2Status(slug);
      return res.data;
    },
    enabled: !!slug,
    refetchInterval: 10000, // Refresh setiap 10 detik
  });
}
