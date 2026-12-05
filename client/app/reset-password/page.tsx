"use client";

import { useState } from "react";
import { resetPassword } from "@/lib/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setMessage("");

    try {
      if (!email) {
        setError("Email address is required");
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setError("Please enter a valid email address");
        return;
      }

      await resetPassword(email);
      setIsSuccess(true);
      setMessage(`Password reset link has been sent to ${email}. Please check your email.`);
      setEmail("");
    } catch (err: any) {
      setError(err.message || "Password reset failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen to-[#1E3A5F] flex flex-col relative overflow-hidden">
      <div className="flex items-center justify-center pt-8 pb-4 px-4 relative z-10">
        <div className="flex flex-col items-center">
          <h1 className="text-white text-2xl md:text-3xl font-bold">PQU</h1>
          <p className="text-[#B8C5D1] text-sm md:text-base text-center mt-1">Reset Password</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 pb-8 relative z-10">
        <div className="w-full max-w-sm bg-white/10 backdrop-blur-md p-6 md:p-8 rounded-2xl shadow-2xl border border-white/20">
          <h2 className="text-white text-xl md:text-2xl font-semibold mb-6 text-center">Reset Password</h2>
          <p className="text-[#B8C5D1] text-sm text-center mb-6">
            Enter your email address and we'll send you a password reset link.
          </p>

          {!isSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="email" className="text-[#B8C5D1] text-sm font-medium block">
                  Email address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@email.com"
                    className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-[#8A9BA8] focus:outline-none focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent transition-all duration-200"
                    required
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                    <svg
                      className="w-5 h-5 text-[#8A9BA8]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl">
                  <div className="flex items-center">
                    <svg
                      className="w-5 h-5 text-red-400 mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="text-red-300 text-sm font-medium">{error}</p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-[#2563EB] to-[#3B82F6] hover:from-[#3B82F6] hover:to-[#2563EB] text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Sending...
                  </div>
                ) : (
                  "Send Reset Link"
                )}
              </button>
            </form>
          ) : (
            <div className="text-center">
              <div className="p-4 bg-green-500/20 border border-green-500/30 rounded-xl mb-6">
                <div className="flex items-center justify-center mb-2">
                  <svg
                    className="w-5 h-5 text-green-400 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span className="text-green-300 text-sm font-medium">Link Sent</span>
                </div>
                <p className="text-green-200 text-sm">{message}</p>
              </div>
              <p className="text-[#B8C5D1] text-sm">Didn't receive email? Check your spam folder.</p>
            </div>
          )}

          <div className="my-6 flex items-center">
            <div className="flex-1 border-t border-white/20"></div>
            <span className="px-3 text-[#8A9BA8] text-sm">or</span>
            <div className="flex-1 border-t border-white/20"></div>
          </div>

          <div className="text-center space-y-2">
            <div>
              <Link
                href="/register"
                className="text-[#2563EB] hover:text-[#3B82F6] text-sm font-medium transition-colors"
              >
                Register
              </Link>
              <span className="mx-2 text-[#8A9BA8]">|</span>
              <Link
                href="/"
                className="text-[#2563EB] hover:text-[#3B82F6] text-sm font-medium transition-colors"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="pb-6 text-center relative z-10">
        <p className="text-[#8A9BA8] text-xs">PQU &copy; {new Date().getFullYear()} - All rights reserved</p>
      </div>
    </main>
  );
}
