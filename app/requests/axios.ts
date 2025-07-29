
import axios from "axios";

export const client = axios.create({
    // Use relative path since we're using Next.js rewrites
    baseURL: "",
    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
    },
    // Remove withCredentials if your API doesn't require cookies
    // withCredentials: true,
});

// Add request interceptor to handle auth tokens
client.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add response interceptor to handle errors
client.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            // Handle unauthorized access
            localStorage.removeItem("token");
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);
