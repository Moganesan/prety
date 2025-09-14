import { client } from "./axios";

const GET_USER_QUERY = `
  query GetUser {
    me {
      id
      email
      fullname
      profile
      creditBalance
      createdAt
      updatedAt
    }
  }
`;

// Project queries
const GET_PROJECT_QUERY = `
  query GetProject($projectId: String!) {
    getProject(projectId: $projectId) {
      id
      userId
      name
      description
      prompt
      template
      aiModel
      buildStatus
      buildUrl
      isPublic
      tokensUsed
      cost
      taskArn
      clusterName
      publicUrl
      previewUrl
      createdAt
      updatedAt
    }
  }
`;

const GET_MY_PROJECTS_QUERY = `
  query GetMyProjects {
    getMyProjects {
      id
      userId
      name
      description
      prompt
      template
      aiModel
      buildStatus
      buildUrl
      isPublic
      tokensUsed
      cost
      taskArn
      clusterName
      deploymentStatus
      publicUrl
      createdAt
      updatedAt
    }
  }
`;

const GET_PROJECT_STATUS_QUERY = `
  query GetProjectStatus($projectId: String!) {
    getProjectStatus(projectId: $projectId) {
      projectId
      taskArn
      status
      publicUrl
      logs
      lastUpdated
    }
  }
`;

const LIST_FILES_QUERY = `
  query ListFiles($projectId: String!, $directory: String!) {
    listFiles(projectId: $projectId, directory: $directory) {
      name
      path
      isDirectory
      size
      modifiedAt
    }
  }
`;

const READ_FILE_QUERY = `
  query ReadFile($projectId: String!, $filePath: String!) {
    readFile(projectId: $projectId, filePath: $filePath)
  }
`;

const GET_PROJECT_URLS_QUERY = `
  query GetProjectUrls($projectId: String!) {
    getProjectUrls(projectId: $projectId) {
      production
      development
      api
    }
  }
`;

const GET_DEV_SERVER_STATUS_QUERY = `
  query GetDevServerStatus($projectId: String!) {
    getDevServerStatus(projectId: $projectId) {
      isRunning
      port
      url
      pid
    }
  }
`;

const GET_PROJECT_INFO_QUERY = `
  query GetProjectInfo($projectId: String!) {
    getProjectInfo(projectId: $projectId) {
      name
      type
      description
      framework
      version
      dependencies
      scripts
      packageManager
      nodeVersion
      createdAt
      updatedAt
    }
  }
`;

const GET_MY_PROJECTS_PAGINATED_QUERY = `
  query GetMyProjectsPaginated($skip: Int, $take: Int) {
    getMyProjectsPaginated(pagination: { skip: $skip, take: $take }) {
      projects {
        id
        userId
        name
        description
        prompt
        template
        aiModel
        buildStatus
        buildUrl
        isPublic
        tokensUsed
        cost
        taskArn
        clusterName
        publicUrl
        previewUrl
        createdAt
        updatedAt
      }
      nextSkip
    }
  }
`;

const GET_GEO_LOCATION_QUERY = `
  query GetLocation($ip: String!) {
    getLocation(ip: $ip) {
      ip
      country
    }
  }
`;

export const getUser = async () => {
  const response = await client.post("", {
    query: GET_USER_QUERY,
  });

  return response.data;
};

// Project queries
export const getProject = async (projectId: string) => {
  const response = await client.post("", {
    query: GET_PROJECT_QUERY,
    variables: {
      projectId: projectId,
    },
  });

  return response.data;
};

export const getMyProjects = async () => {
  const response = await client.post("", {
    query: GET_MY_PROJECTS_QUERY,
  });

  return response.data;
};

export const getProjectStatus = async (projectId: string) => {
  const response = await client.post("", {
    query: GET_PROJECT_STATUS_QUERY,
    variables: {
      projectId: projectId,
    },
  });

  return response.data;
};
export const listFiles = async (projectId: string, directory: string = "") => {
  const response = await client.post("", {
    query: LIST_FILES_QUERY,
    variables: {
      projectId: projectId,
      directory: directory,
    },
  });

  return response.data;
};

export const readFile = async (projectId: string, filePath: string) => {
  const response = await client.post("", {
    query: READ_FILE_QUERY,
    variables: {
      projectId: projectId,
      filePath: filePath,
    },
  });

  return response.data;
};

export const getProjectUrls = async (projectId: string) => {
  const response = await client.post("", {
    query: GET_PROJECT_URLS_QUERY,
    variables: {
      projectId: projectId,
    },
  });

  return response.data;
};

export const getDevServerStatus = async (projectId: string) => {
  const response = await client.post("", {
    query: GET_DEV_SERVER_STATUS_QUERY,
    variables: {
      projectId: projectId,
    },
  });

  return response.data;
};

export const getProjectInfo = async (projectId: string) => {
  const response = await client.post("", {
    query: GET_PROJECT_INFO_QUERY,
    variables: {
      projectId: projectId,
    },
  });

  return response.data;
};

export const getMyProjectsPaginated = async ({ skip, take }: { skip: number; take: number }) => {
  const response = await client.post("", {
    query: GET_MY_PROJECTS_PAGINATED_QUERY,
    variables: {
      skip: skip,
      take: take,
    },
  });

  return response.data;
};

export const getGeoLocation = async (ip: string) => {
  const response = await client.post("", {
    query: GET_GEO_LOCATION_QUERY,
    variables: {
      ip: ip,
    },
  });

  return response.data;
};