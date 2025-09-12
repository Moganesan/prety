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
  TabsContent,
  TabsList,
  TabsTrigger,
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
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4">
      {/* Gradient Background */}
      <div className="absolute inset-0 hero-gradient opacity-90" />

      {/* Animated gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-lovable-purple/20 via-lovable-blue/20 to-lovable-pink/20 animate-pulse" />

      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:20px_20px]" />

      {/* Floating elements for visual interest */}
      <div
        className="absolute top-20 left-10 w-32 h-32 bg-lovable-purple/10 rounded-full blur-xl animate-bounce"
        style={{ animationDelay: "0s", animationDuration: "6s" }}
      />
      <div
        className="absolute top-40 right-20 w-24 h-24 bg-lovable-blue/10 rounded-full blur-xl animate-bounce"
        style={{ animationDelay: "2s", animationDuration: "8s" }}
      />
      <div
        className="absolute bottom-40 left-20 w-28 h-28 bg-lovable-pink/10 rounded-full blur-xl animate-bounce"
        style={{ animationDelay: "4s", animationDuration: "7s" }}
      />
      <div
        className="absolute bottom-20 right-10 w-20 h-20 bg-lovable-orange/10 rounded-full blur-xl animate-bounce"
        style={{ animationDelay: "1s", animationDuration: "9s" }}
      />

      {/* Content */}
      <div className="relative z-10 w-full max-w-md">
        <Card className="w-full bg-white/10 backdrop-blur-md border-white/20">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <span className="text-2xl">✨</span>
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-white">
              Welcome to pretty
            </CardTitle>
            <CardDescription className="text-white/80">
              Sign in to your account or create a new one
            </CardDescription>
          </CardHeader>

          <CardContent>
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

            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-white/10 border border-white/20">
                <TabsTrigger
                  value="signin"
                  className="data-[state=active]:bg-white/20 text-white"
                >
                  Sign In
                </TabsTrigger>
                <TabsTrigger
                  value="signup"
                  className="data-[state=active]:bg-white/20 text-white"
                >
                  Sign Up
                </TabsTrigger>
              </TabsList>

              <TabsContent value="signin" className="space-y-4 mt-6">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email" className="text-white">
                      Email
                    </Label>
                    <Input
                      id="signin-email"
                      type="email"
                      placeholder="Enter your email"
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                      value={signInData.email}
                      onChange={handleSignInChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signin-password" className="text-white">
                      Password
                    </Label>
                    <Input
                      id="signin-password"
                      type="password"
                      placeholder="Enter your password"
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                      value={signInData.password}
                      onChange={handleSignInChange}
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-white/20 hover:bg-white/30 text-white border border-white/20"
                    disabled={signInMutation.isPending}
                  >
                    {signInMutation.isPending ? "Signing in..." : "Sign In"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="space-y-4 mt-6">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-fullname" className="text-white">
                      Full Name
                    </Label>
                    <Input
                      id="signup-fullname"
                      type="text"
                      placeholder="Enter your full name"
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                      value={signUpData.fullname}
                      onChange={handleSignUpChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email" className="text-white">
                      Email
                    </Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="Enter your email"
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                      value={signUpData.email}
                      onChange={handleSignUpChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password" className="text-white">
                      Password
                    </Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="Create a password"
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                      value={signUpData.password}
                      onChange={handleSignUpChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="signup-confirmPassword"
                      className="text-white"
                    >
                      Confirm Password
                    </Label>
                    <Input
                      id="signup-confirmPassword"
                      type="password"
                      placeholder="Confirm your password"
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                      value={signUpData.confirmPassword}
                      onChange={handleSignUpChange}
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-white/20 hover:bg-white/30 text-white border border-white/20"
                    disabled={signUpMutation.isPending}
                  >
                    {signUpMutation.isPending
                      ? "Creating account..."
                      : "Create Account"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <div className="mt-6">
              <div className="relative">
                <Separator className="bg-white/20" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="bg-transparent px-2 text-white/80 text-sm">
                    Or continue with
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <Button
                  variant="outline"
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  onClick={() =>
                    (window.location.href = `${backendClient.defaults.baseURL}/auth/google`)
                  }
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Google
                </Button>
                <Button
                  variant="outline"
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  onClick={() =>
                    (window.location.href = `${backendClient.defaults.baseURL}/auth/github`)
                  }
                >
                  <Github className="w-4 h-4 mr-2" />
                  GitHub
                </Button>
              </div>
            </div>

            <div className="mt-6 text-center">
              <Link
                href="/"
                className="text-white/80 hover:text-white text-sm underline-offset-4 hover:underline transition-smooth"
              >
                Back to home
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
