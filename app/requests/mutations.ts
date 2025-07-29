import { client } from "./axios";

export const SIGNUP_MUTATION = ` mutation SignUp($email: String!) {
    signUp(email: $email)
  }`;


export const COMPLETE_SIGNUP = `mutation CompleteSignUp($session: String!, $type: String!, $accessToken: String, $username: String!, $password: String!){
    completeSignUp(completeSignUp:{ session: $session, type: $type, accessToken: $accessToken, username: $username, password: $password })
}`;


export const LOGIN = `mutation Loging($email: String!, $password: String!){
    login(login: { email: $email, password: $password })
}`;


export const signUp = async (email: string) => {
    const response = await client.post("", {
        query: SIGNUP_MUTATION,
        variables: {
            email: email,
        },
    });

    return response;
};

export const completeSignUp = async (
    session: string,
    type: string,
    username: string,
    password: string,
    accessToken?: string
) => {
    const response = await client.post("", {
        query: COMPLETE_SIGNUP,
        variables: {
            session: session,
            type: type,
            accessToken: accessToken ? accessToken : null,
            username: username,
            password: password,
        },
    });
    return response;
};


export const signIn = async (email: string, password: string) => {
    const response = await client.post("", {
        query: LOGIN,
        variables: {
            email: email,
            password: password,
        },
    });

    return response;
};
