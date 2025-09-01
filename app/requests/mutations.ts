import { client } from "./axios";

export const SIGNUP_MUTATION = ` 
  mutation SignUp($fullname: String!, $email: String!, $password: String!) {
    signUp(signUp: { fullname: $fullname, email: $email, password: $password })
  }
`;

export const LOGIN_MUTATION = `
  mutation Login($email: String!, $password: String!) {
    login(login: { email: $email, password: $password })
  }
`;

export const VERIFY_EMAIL_QUERY = `
  query VerifyEmail($token: String!) {
    verifyEmail(token: $token) {
      refresh_token
    }
  }
`;

// Project mutations
export const CREATE_PROJECT_MUTATION = `
  mutation CreateProject($prompt: String!) {
    createProject(data: { prompt: $prompt }) {
      project {
        id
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
      taskArn
      clusterName
      status
      publicUrl
    }
  }
`;

export const MODIFY_PROJECT_MUTATION = `
  mutation ModifyProject($projectId: String!, $modificationPrompt: String!) {
    modifyProject(projectId: $projectId, data: { modificationPrompt: $modificationPrompt }) {
      project {
        id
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
      taskArn
      clusterName
      status
      publicUrl
    }
  }
`;

export const UPDATE_PROJECT_MUTATION = `
  mutation UpdateProject($projectId: String!, $name: String, $description: String, $isPublic: Boolean) {
    updateProject(projectId: $projectId, data: { name: $name, description: $description, isPublic: $isPublic }) {
      id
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

export const DELETE_PROJECT_MUTATION = `
  mutation DeleteProject($projectId: String!) {
    deleteProject(projectId: $projectId)
  }
`;

// File operations mutations
export const WRITE_FILE_MUTATION = `
  mutation WriteFile($projectId: String!, $filePath: String!, $content: String!) {
    writeFile(input: { projectId: $projectId, filePath: $filePath, content: $content })
  }
`;

export const CREATE_FILE_MUTATION = `
  mutation CreateFile($projectId: String!, $filePath: String!, $isDirectory: Boolean!) {
    createFile(input: { projectId: $projectId, filePath: $filePath, isDirectory: $isDirectory })
  }
`;

export const DELETE_FILE_MUTATION = `
  mutation DeleteFile($projectId: String!, $filePath: String!) {
    deleteFile(input: { projectId: $projectId, filePath: $filePath })
  }
`;

export const RENAME_FILE_MUTATION = `
  mutation RenameFile($projectId: String!, $oldPath: String!, $newPath: String!) {
    renameFile(input: { projectId: $projectId, oldPath: $oldPath, newPath: $newPath }) {
      success
      oldPath
      newPath
      itemType
      message
    }
  }
`;

export const RUN_COMMAND_MUTATION = `
  mutation RunCommand($projectId: String!, $command: String!, $cwd: String!) {
    runCommand(input: { projectId: $projectId, command: $command, cwd: $cwd }) {
      stdout
      stderr
      success
    }
  }
`;

export const BUILD_PROJECT_MUTATION = `
  mutation BuildProject($projectId: String!) {
    buildProject(projectId: $projectId) {
      stdout
      stderr
      success
    }
  }
`;

export const START_DEV_SERVER_MUTATION = `
  mutation StartDevServer($projectId: String!) {
    startDevServer(projectId: $projectId)
  }
`;

export const STOP_DEV_SERVER_MUTATION = `
  mutation StopDevServer($projectId: String!) {
    stopDevServer(projectId: $projectId)
  }
`;

export const RESTART_PROJECT_MUTATION = `
  mutation RestartProject($projectId: String!) {
    restartProject(projectId: $projectId) {
      projectId
      taskArn
      status
      publicUrl
      logs
      lastUpdated
    }
  }
`;

export const signUp = async (fullname: string, email: string, password: string) => {
    const response = await client.post("", {
        query: SIGNUP_MUTATION,
        variables: {
            fullname: fullname,
            email: email,
            password: password,
        },
    });

    return response;
};

export const signIn = async (email: string, password: string) => {
    const response = await client.post("", {
        query: LOGIN_MUTATION,
        variables: {
            email: email,
            password: password,
        },
    });

    return response;
};

export const verifyEmail = async (token: string) => {
    const response = await client.post("", {
        query: VERIFY_EMAIL_QUERY,
        variables: {
            token: token,
        },
    });

    return response;
};

// Project mutations
export const createProject = async (prompt: string) => {
    const response = await client.post("", {
        query: CREATE_PROJECT_MUTATION,
        variables: {
            prompt: prompt,
        },
    });

    return response.data;
};

export const modifyProject = async (projectId: string, modificationPrompt: string) => {
    const response = await client.post("", {
        query: MODIFY_PROJECT_MUTATION,
        variables: {
            projectId: projectId,
            modificationPrompt: modificationPrompt,
        },
    });

    return response.data;
};

export const updateProject = async (projectId: string, data: { name?: string; description?: string; isPublic?: boolean }) => {
    const response = await client.post("", {
        query: UPDATE_PROJECT_MUTATION,
        variables: {
            projectId: projectId,
            ...data,
        },
    });

    return response.data;
};

export const deleteProject = async (projectId: string) => {
    const response = await client.post("", {
        query: DELETE_PROJECT_MUTATION,
        variables: {
            projectId: projectId,
        },
    });

    return response.data;
};

// File operations
export const writeFile = async (projectId: string, filePath: string, content: string) => {
    const response = await client.post("", {
        query: WRITE_FILE_MUTATION,
        variables: {
            projectId: projectId,
            filePath: filePath,
            content: content,
        },
    });

    return response.data;
};

export const createFile = async (projectId: string, filePath: string, isDirectory: boolean = false) => {
    const response = await client.post("", {
        query: CREATE_FILE_MUTATION,
        variables: {
            projectId: projectId,
            filePath: filePath,
            isDirectory: isDirectory,
        },
    });

    return response.data;
};

export const deleteFile = async (projectId: string, filePath: string) => {
    const response = await client.post("", {
        query: DELETE_FILE_MUTATION,
        variables: {
            projectId: projectId,
            filePath: filePath,
        },
    });

    return response.data;
};

export const renameFile = async (projectId: string, oldPath: string, newPath: string) => {
    const response = await client.post("", {
        query: RENAME_FILE_MUTATION,
        variables: {
            projectId: projectId,
            oldPath: oldPath,
            newPath: newPath,
        },
    });

    return response.data;
};

export const runCommand = async (projectId: string, command: string, cwd: string = "") => {
    const response = await client.post("", {
        query: RUN_COMMAND_MUTATION,
        variables: {
            projectId: projectId,
            command: command,
            cwd: cwd,
        },
    });

    return response.data;
};

export const buildProject = async (projectId: string) => {
    const response = await client.post("", {
        query: BUILD_PROJECT_MUTATION,
        variables: {
            projectId: projectId,
        },
    });

    return response.data;
};

export const startDevServer = async (projectId: string) => {
    const response = await client.post("", {
        query: START_DEV_SERVER_MUTATION,
        variables: {
            projectId: projectId,
        },
    });

    return response.data;
};

export const stopDevServer = async (projectId: string) => {
    const response = await client.post("", {
        query: STOP_DEV_SERVER_MUTATION,
        variables: {
            projectId: projectId,
        },
    });

    return response.data;
};

export const restartProject = async (projectId: string) => {
    const response = await client.post("", {
        query: RESTART_PROJECT_MUTATION,
        variables: {
            projectId: projectId,
        },
    });

    return response.data;
};
