import axios from "axios";

export const client = axios.create({
  // Use relative path since we're using Next.js rewrites
  baseURL: process.env.NEXT_PUBLIC_GRAPHQL_API_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  // Remove withCredentials if your API doesn't require cookies
  withCredentials: true,
});

// Add request interceptor to handle auth tokens
client.interceptors.request.use(
  config => {
    // Check if we're on the client side before accessing document
    const token = document?.cookie
      ?.split("; ")
      ?.find(row => row.startsWith("auth="))
      ?.split("=")[1];
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

export const backendClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5050',
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
});

// Add request interceptor to handle auth tokens
backendClient.interceptors.request.use(
  config => {
    // Check if we're on the client side before accessing document
    const token = document?.cookie
      ?.split("; ")
      ?.find(row => row.startsWith("auth="))
      ?.split("=")[1];
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  error => {
    return Promise.reject(error);
  }
);
