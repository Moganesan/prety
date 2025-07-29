
import axios from "axios";

export const client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_GRAPHQL_API_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});
