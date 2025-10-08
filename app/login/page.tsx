"use client";
import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import {
  Tabs,
} from "@/app/components/ui/tabs";
import { Separator } from "@/app/components/ui/separator";
import { Github, Mail } from "lucide-react";
import Link from "next/link";
import { useSignIn, useSignUp } from "@/app/hooks/useAuth";

// Add this import
import { backendClient } from "@/app/requests/axios";

const Auth = () => {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signup');

  // TanStack Query hooks
  const signInMutation = useSignIn();
  const signUpMutation = useSignUp();

  // Form state for sign in
  const [signInData, setSignInData] = useState({
    email: "",
    password: "",
  });

  // Form state for sign up
  const [signUpData, setSignUpData] = useState({
    fullname: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleSignInChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSignInData({
      ...signInData,
      [e.target.id.replace("signin-", "")]: e.target.value,
    });
  };

  const handleSignUpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSignUpData({
      ...signUpData,
      [e.target.id.replace("signup-", "")]: e.target.value,
    });
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      await signInMutation.mutateAsync(signInData);
      setSuccess("Successfully signed in!");
    } catch (err: unknown) {
      console.error("Sign in error:", err);
      setError(err instanceof Error ? err.message : "Failed to sign in");
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validate password confirmation
    if (signUpData.password !== signUpData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // Validate password length
    if (signUpData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    try {
      await signUpMutation.mutateAsync({
        fullname: signUpData.fullname,
        email: signUpData.email,
        password: signUpData.password,
      });

      setSuccess(
        "Account created successfully! Please check your email for verification."
      );

      // Clear form
      setSignUpData({
        fullname: "",
        email: "",
        password: "",
        confirmPassword: "",
      });
    } catch (err: unknown) {
      console.error("Sign up error:", err);
      setError(err instanceof Error ? err.message : "Failed to create account");
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background with glowing streaks */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-black to-gray-900">
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-blue-500/20 via-transparent to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-1/3 bg-gradient-to-t from-green-500/20 via-transparent to-transparent"></div>
        <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-gradient-to-t from-red-500/20 via-transparent to-transparent"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-md">
        <Card className="w-full bg-gray-800/90 backdrop-blur-md border-gray-700 rounded-2xl shadow-2xl">
          {/* Close button */}
          <div className="flex justify-end p-4">
            <button className="text-gray-400 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <CardContent className="px-6 pb-6">
            {/* Tabs */}
            <div className="flex mb-6">
              <button 
                onClick={() => setActiveTab('signin')}
                className={`flex-1 py-3 px-4 text-center rounded-lg transition-colors ${
                  activeTab === 'signin' 
                    ? 'bg-gray-700 text-white font-medium' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Sign in
              </button>
              <button 
                onClick={() => setActiveTab('signup')}
                className={`flex-1 py-3 px-4 text-center rounded-lg transition-colors ${
                  activeTab === 'signup' 
                    ? 'bg-gray-700 text-white font-medium' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Sign up
              </button>
            </div>

            {/* Form Title */}
            <h2 className="text-2xl font-bold text-white mb-6">
              {activeTab === 'signin' ? 'Welcome back' : 'Create an account'}
            </h2>

            {/* Error/Success Messages */}
            {error && (
              <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-md">
                <p className="text-red-200 text-sm">{error}</p>
              </div>
            )}
            {success && (
              <div className="mb-4 p-3 bg-green-500/20 border border-green-500/30 rounded-md">
                <p className="text-green-200 text-sm">{success}</p>
              </div>
            )}

            {/* Sign In Form */}
            {activeTab === 'signin' && (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <Input
                    id="signin-email"
                    type="email"
                    placeholder="Enter your email"
                    className="bg-gray-700 border-gray-600 text-white placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-lg"
                    value={signInData.email}
                    onChange={handleSignInChange}
                    required
                  />
                </div>

                <div>
                  <Input
                    id="signin-password"
                    type="password"
                    placeholder="Enter your password"
                    className="bg-gray-700 border-gray-600 text-white placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-lg"
                    value={signInData.password}
                    onChange={handleSignInChange}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gray-200 hover:bg-gray-300 text-black font-semibold py-3 rounded-lg transition-colors"
                  disabled={signInMutation.isPending}
                >
                  {signInMutation.isPending ? "Signing in..." : "Sign in"}
                </Button>
              </form>
            )}

            {/* Sign Up Form */}
            {activeTab === 'signup' && (
              <form onSubmit={handleSignUp} className="space-y-4">
                <div>
                  <Input
                    id="signup-fullname"
                    type="text"
                    placeholder="Full name"
                    className="bg-gray-700 border-gray-600 text-white placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-lg"
                    value={signUpData.fullname}
                    onChange={handleSignUpChange}
                    required
                  />
                </div>

                <div>
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder="Enter your email"
                    className="bg-gray-700 border-gray-600 text-white placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-lg"
                    value={signUpData.email}
                    onChange={handleSignUpChange}
                    required
                  />
                </div>

                <div>
                  <Input
                    id="signup-password"
                    type="password"
                    placeholder="Create a password"
                    className="bg-gray-700 border-gray-600 text-white placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-lg"
                    value={signUpData.password}
                    onChange={handleSignUpChange}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gray-200 hover:bg-gray-300 text-black font-semibold py-3 rounded-lg transition-colors"
                  disabled={signUpMutation.isPending}
                >
                  {signUpMutation.isPending ? "Creating account..." : "Create an account"}
                </Button>
              </form>
            )}

            {/* Separator */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-800 text-gray-400">OR SIGN IN WITH</span>
              </div>
            </div>

            {/* Social Login */}
            <div className="grid grid-cols-2 gap-4">
              <Button
                variant="outline"
                className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600 rounded-lg py-3"
                onClick={() =>
                  (window.location.href = `${backendClient.defaults.baseURL}/auth/google`)
                }
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Google
              </Button>
              <Button
                variant="outline"
                className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600 rounded-lg py-3"
                onClick={() =>
                  (window.location.href = `${backendClient.defaults.baseURL}/auth/github`)
                }
              >
                <Github className="w-5 h-5 mr-2" />
                GitHub
              </Button>
            </div>

            {/* Terms */}
            <p className="text-center text-gray-400 text-sm mt-6">
              By creating an account, you agree to our{" "}
              <Link href="/terms" className="text-blue-400 hover:text-blue-300 underline">
                Terms & Service
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
