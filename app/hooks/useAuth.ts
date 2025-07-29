import { useMutation } from "@tanstack/react-query";
import { signIn, signUp } from "@/app/requests/mutations";
import { useRouter } from "next/navigation";

interface SignInCredentials {
    email: string;
    password: string;
}

interface SignUpCredentials {
    fullname: string;
    email: string;
    password: string;
}

interface AuthResponse {
    data?: {
        data?: {
            login?: string;
            signUp?: boolean;
        };
        errors?: Array<{ message: string }>;
    };
    errors?: Array<{ message: string }>;
}

export const useSignIn = () => {
    const router = useRouter();

    return useMutation({
        mutationFn: async (credentials: SignInCredentials) => {
            const response = await signIn(credentials.email, credentials.password);

            // Check for GraphQL errors in the response
            if (response.data?.errors && response.data.errors.length > 0) {
                throw new Error(response.data.errors[0].message);
            }

            // Check if login was successful
            if (!response.data?.data?.login) {
                throw new Error("Invalid credentials");
            }

            return response as AuthResponse;
        },
        onSuccess: (res: any) => {
            // Store the token
            localStorage.setItem("token", res.data.data.login);
            // Redirect to project page
            router.push("/project");
        },
        onError: (error: any) => {
            console.error("Sign in error:", error);
        },
    });
};

export const useSignUp = () => {
    return useMutation({
        mutationFn: async (credentials: SignUpCredentials) => {
            const response = await signUp(
                credentials.fullname,
                credentials.email,
                credentials.password
            );

            // Check for GraphQL errors in the response
            if (response.data?.errors && response.data.errors.length > 0) {
                throw new Error(response.data.errors[0].message);
            }

            // Check if signup was successful
            if (!response.data?.data?.signUp) {
                throw new Error("Failed to create account");
            }

            return response as AuthResponse;
        },
        onSuccess: (data) => {
            console.log("Sign up successful:", data);
        },
        onError: (error: any) => {
            console.error("Sign up error:", error);
        },
    });
}; 