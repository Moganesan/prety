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

export const signUp = async (fullname: string, email: string, password: string) => {
    const response = await client.post("/api/graphql", {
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
    const response = await client.post("/api/graphql", {
        query: LOGIN_MUTATION,
        variables: {
            email: email,
            password: password,
        },
    });

    return response;
};

export const verifyEmail = async (token: string) => {
    const response = await client.post("/api/graphql", {
        query: VERIFY_EMAIL_QUERY,
        variables: {
            token: token,
        },
    });

    return response;
};
