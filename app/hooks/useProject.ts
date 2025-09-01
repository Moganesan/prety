import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useInfiniteQuery } from "@tanstack/react-query";
import { 
  createProject, 
  writeFile,
  createFile,
  deleteFile,
  renameFile,
  runCommand,
  buildProject,
  startDevServer,
  stopDevServer
} from "@/app/requests/mutations";
import { restartProject } from "@/app/requests/mutations";
import { 
  getProject,
  getProjectStatus, 
  readFile,
  getProjectUrls,
  getDevServerStatus,
  getProjectInfo
} from "@/app/requests/query";
import { getMyProjectsPaginated } from "@/app/requests/query";
import { backendClient } from "@/app/requests/axios";

// Types
export interface Project {
  id: string;
  userId: string;
  name?: string;
  description?: string;
  prompt: string;
  template?: string;
  aiModel: string;
  buildStatus?: string;
  buildUrl?: string;
  isPublic: boolean;
  tokensUsed?: number;
  cost?: number;
  taskArn?: string;
  clusterName?: string;
  deploymentStatus?: string;
  publicUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectResult {
  project: Project;
  taskArn: string;
  clusterName: string;
  status: string;
  publicUrl?: string;
}

export interface ContainerStatus {
  projectId: string;
  taskArn: string;
  status: string;
  publicUrl?: string;
  logs?: string;
  lastUpdated: string;
}

export interface IDEContainerStatus {
  projectId: string;
  status: string;
  publicUrl?: string;
  taskArn?: string;
  serviceName?: string;
  clusterName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FileInfo {
  name?: string;
  path: string;
  isDirectory: boolean;
  size?: number;
  modifiedAt?: string;
}

export interface CommandResult {
  stdout: string;
  stderr: string;
  success: boolean;
}

export interface ProjectUrls {
  production: string;
  development: string;
  api: string;
}

export interface DevServerStatus {
  isRunning: boolean;
  port?: number;
  url?: string;
  pid?: number;
}

export interface ProjectInfo {
  name: string;
  type: string;
  description?: string;
  framework: string;
  version: string;
  dependencies: string[];
  scripts: string[];
  packageManager: string;
  nodeVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedProjects {
  projects: Project[];
  nextSkip?: number | null;
}

// Custom hooks
export const useCreateProject = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (prompt: string) => createProject(prompt),
    onSuccess: () => {
      // Invalidate and refetch project-related queries
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project'] });
    },
  });
};

export const useProjectStatus = (projectId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['projectStatus', projectId],
    queryFn: () => getProjectStatus(projectId),
    enabled: enabled && !!projectId,
    refetchInterval: 2000, // Poll every 2 seconds
    refetchIntervalInBackground: true,
  });
};

export const useProject = (projectId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['project', projectId],
    queryFn: () => getProject(projectId),
    enabled: enabled && !!projectId,
  });
};

export const useListFiles = (projectId: string, directory: string = "", enabled: boolean = true) => {
  return useQuery({
    queryKey: ['files', projectId, directory],
    queryFn: async () => {
      
      const response = await backendClient.get(`/api/ide/files`, {
        params: {
          projectId,
          directory,
          tree: 'true' // Get tree structure
        },
      });
      
      const data = response.data;
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch files');
      }
      
      return { data: { listFiles: data.files } };
    },
    enabled: enabled && !!projectId,
  });
};

export const useReadFile = (projectId: string, filePath: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['file', projectId, filePath],
    queryFn: () => readFile(projectId, filePath),
    enabled: enabled && !!projectId && !!filePath,
  });
};

export const useWriteFile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ projectId, filePath, content }: { projectId: string; filePath: string; content: string }) =>
      writeFile(projectId, filePath, content),
    onSuccess: (data, variables) => {
      // Invalidate file queries
      queryClient.invalidateQueries({ queryKey: ['file', variables.projectId, variables.filePath] });
      queryClient.invalidateQueries({ queryKey: ['files', variables.projectId] });
    },
  });
};

export const useCreateFile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ projectId, filePath, isDirectory }: { projectId: string; filePath: string; isDirectory: boolean }) =>
      createFile(projectId, filePath, isDirectory),
    onSuccess: (data, variables) => {
      // Invalidate files list
      const directory = variables.filePath.split('/').slice(0, -1).join('/');
      queryClient.invalidateQueries({ queryKey: ['files', variables.projectId, directory] });
    },
  });
};

export const useDeleteFile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ projectId, filePath }: { projectId: string; filePath: string }) =>
      deleteFile(projectId, filePath),
    onSuccess: (data, variables) => {
      // Invalidate file queries
      queryClient.invalidateQueries({ queryKey: ['file', variables.projectId, variables.filePath] });
      queryClient.invalidateQueries({ queryKey: ['files', variables.projectId] });
    },
  });
};

export const useRenameFile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ projectId, oldPath, newPath }: { projectId: string; oldPath: string; newPath: string }) =>
      renameFile(projectId, oldPath, newPath),
    onSuccess: (data, variables) => {
      // Invalidate file queries
      queryClient.invalidateQueries({ queryKey: ['file', variables.projectId, variables.oldPath] });
      queryClient.invalidateQueries({ queryKey: ['file', variables.projectId, variables.newPath] });
      queryClient.invalidateQueries({ queryKey: ['files', variables.projectId] });
    },
  });
};

export const useRunCommand = () => {
  return useMutation({
    mutationFn: ({ projectId, command, cwd }: { projectId: string; command: string; cwd?: string }) =>
      runCommand(projectId, command, cwd || ""),
  });
};

export const useBuildProject = () => {
  return useMutation({
    mutationFn: (projectId: string) => buildProject(projectId),
  });
};

export const useStartDevServer = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (projectId: string) => startDevServer(projectId),
    onSuccess: (data, projectId) => {
      // Invalidate dev server status
      queryClient.invalidateQueries({ queryKey: ['devServerStatus', projectId] });
    },
  });
};

export const useStopDevServer = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (projectId: string) => stopDevServer(projectId),
    onSuccess: (data, projectId) => {
      // Invalidate dev server status
      queryClient.invalidateQueries({ queryKey: ['devServerStatus', projectId] });
    },
  });
};

export const useRestartProject = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (projectId: string) => restartProject(projectId),
    onSuccess: (data, projectId) => {
      // Invalidate project status to reflect the new state
      queryClient.invalidateQueries({ queryKey: ['projectStatus', projectId] });
    },
  });
};

export const useProjectUrls = (projectId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['projectUrls', projectId],
    queryFn: () => getProjectUrls(projectId),
    enabled: enabled && !!projectId,
  });
};

export const useDevServerStatus = (projectId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['devServerStatus', projectId],
    queryFn: () => getDevServerStatus(projectId),
    enabled: enabled && !!projectId,
    refetchInterval: 5000, // Poll every 5 seconds
    refetchIntervalInBackground: true,
  });
};

export const useProjectInfo = (projectId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['projectInfo', projectId],
    queryFn: () => getProjectInfo(projectId),
    enabled: enabled && !!projectId,
  });
};

export const useMyProjectsPaginated = (take: number = 12) => {
  return useInfiniteQuery({
    queryKey: ['myProjectsPaginated', take],
    queryFn: async ({ pageParam }) => {
      const skip = typeof pageParam === 'number' ? pageParam : 0;
      return getMyProjectsPaginated({ skip, take });
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      // The GraphQL client returns { data: { getMyProjectsPaginated: { projects, nextSkip } } }
      const nextSkip = lastPage?.data?.getMyProjectsPaginated?.nextSkip;
      return typeof nextSkip === 'number' ? nextSkip : undefined;
    },
  });
};
