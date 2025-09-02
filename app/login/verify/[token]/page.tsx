"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import { verifyEmail } from "@/app/requests/mutations";
import { useRouter } from "next/navigation";

export default function VerifyPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const verifyEmailToken = async () => {
      setIsLoading(true);
      setError(null);
      setSuccess(null);

      try {
        const res = await verifyEmail(token);

        if (res.data?.errors && res.data.errors.length > 0) {
          setError(res.data.errors[0].message);
          setTimeout(() => {
            router.push("/login");
          }, 3000);
        } else if (res.data?.data?.verifyEmail?.refresh_token) {
          setSuccess("Email verified successfully! Redirecting to login...");
          // Store the refresh token if needed
          localStorage.setItem(
            "refresh_token",
            res.data.data.verifyEmail.refresh_token
          );
          setTimeout(() => {
            router.push("/");
          }, 2000);
        } else {
          setError("Verification failed. Please try again.");
          setTimeout(() => {
            router.push("/login");
          }, 3000);
        }
      } catch (err: unknown) {
        console.error("Verification error:", err);
        setError("Verification failed. Please try again.");
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      verifyEmailToken();
    }
  }, [token, router]);

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4">
      {/* Gradient Background */}
      <div className="absolute inset-0 hero-gradient opacity-90" />

      {/* Animated gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-lovable-purple/20 via-lovable-blue/20 to-lovable-pink/20 animate-pulse" />

      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:20px_20px]" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-md text-center">
        <div className="bg-white/10 backdrop-blur-md border-white/20 rounded-lg p-8">
          {isLoading ? (
            <div className="space-y-4">
              <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto"></div>
              <p className="text-white text-lg">Verifying your email...</p>
            </div>
          ) : error ? (
            <div className="space-y-4">
              <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mx-auto">
                <span className="text-red-400 text-2xl">✕</span>
              </div>
              <h2 className="text-white text-xl font-semibold">
                Verification Failed
              </h2>
              <p className="text-red-200">{error}</p>
              <p className="text-white/80 text-sm">Redirecting to login...</p>
            </div>
          ) : success ? (
            <div className="space-y-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                <span className="text-green-400 text-2xl">✓</span>
              </div>
              <h2 className="text-white text-xl font-semibold">
                Email Verified!
              </h2>
              <p className="text-green-200">{success}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto">
                <span className="text-blue-400 text-2xl">?</span>
              </div>
              <h2 className="text-white text-xl font-semibold">Verification</h2>
              <p className="text-white/80">Processing verification...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
