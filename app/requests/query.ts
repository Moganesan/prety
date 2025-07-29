import { client } from "./axios";
const GET_USER_QUERY = `
  query GetUser {
    me {
      id
      email
      fullname
      profile
      createdAt
      updatedAt
    }
  }
`; 

export const getUser = async () => {  
  const response = await client.post("", {
    query: GET_USER_QUERY,
  });

  return response.data;
};  