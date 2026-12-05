"use client";

import { useState, useEffect, Suspense } from "react";
import toast from "react-hot-toast";
import { useRouter, useSearchParams } from "next/navigation";
import { login, verifyEmail } from "@/lib/auth";
import Spinner from "@/components/Spinner";
import { PLAYLIST_URL } from "@/lib/config";

function HomeContent() {
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    const verified = searchParams.get("verified");
    const token = searchParams.get("token");

    if (verified === "true" && token) {
      handleEmailVerification(token);
    }
  }, [searchParams, isHydrated]);

  const handleEmailVerification = async (token: string) => {
    setIsVerifying(true);

    try {
      const response = await verifyEmail(token);
      toast.success("Email verified!");

      window.history.replaceState({}, "", "/");
    } catch (error: any) {
      console.error("❌ Email verification error:", error);
      toast.error(error.message || "Email verification failed");
    } finally {
      setIsVerifying(false);
    }
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateEmail(formData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);

    try {
      const response = await login(formData.email, formData.password);
      if (response.success) {
        toast.success("Login successful!");
        router.push("/home");
        return;
      } else {
        toast.error("Login failed");
        setIsLoading(false);
      }
    } catch (error: any) {
      console.error("❌ Login error:", error);
      toast.error("An error occurred during login");
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    router.push("/reset-password");
  };

  const handleSignUp = () => {
    router.push("/register");
  };

  if (!isHydrated) {
    return (
      <main className="h-screen-safe to-[#1E3A5F] flex flex-col justify-center items-center">
        <Spinner />
      </main>
    );
  }

  return (
    <main className="h-screen-safe to-[#1E3A5F] flex flex-col justify-between relative">
      <div className="flex-1 flex items-center justify-center px-4 relative z-10 flex-col gap-4 mt-2 mb-2">
        <div className="w-full max-w-sm bg-white/5    rounded-2xl shadow-2xl border border-white/20">
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10">
            <div className="flex items-center justify-between">
              <img
                src="/pqu_playlist.png"
                alt="PQU Logo"
                width={100}
                height={100}
                className="mb-4 rounded-xl mr-4"
              />
              <p className="text-white/70 text-sm mb-4">Discover shared music on Spotify</p>
            </div>
            <a
              href={PLAYLIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full py-3 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white font-medium rounded-xl hover:from-[#3B82F6] hover:to-[#2563EB] transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] text-center"
            >
              <span className="flex items-center justify-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.84-.179-.959-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.361 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z" />
                </svg>
                View on Spotify
              </span>
            </a>
          </div>
        </div>

        <div className="w-full max-w-sm bg-white/10 backdrop-blur-md p-6 md:p-8 rounded-2xl shadow-2xl border border-white/20">
          <h2 className="text-white text-xl md:text-2xl font-semibold mb-6 text-center">
            {isVerifying ? "Verifying email..." : "Login"}
          </h2>

          {isVerifying && (
            <div className="mb-6 p-4 bg-blue-500/20 border border-blue-500/30 rounded-xl text-center">
              <div className="flex items-center justify-center mb-2">
                <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mr-2"></div>
                <span className="text-blue-300 text-sm font-medium">Verifying email...</span>
              </div>
              <p className="text-blue-200 text-xs">Redirecting to main page...</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="text-[#B8C5D1] text-sm font-medium block">
                Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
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

            <div className="space-y-2">
              <label htmlFor="password" className="text-[#B8C5D1] text-sm font-medium block">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="At least 6 characters"
                  className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-[#8A9BA8] focus:outline-none focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent transition-all duration-200"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#8A9BA8] hover:text-white transition-colors"
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                      />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="text-right">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-[#2563EB] hover:text-[#3B82F6] text-sm font-medium transition-colors"
              >
                Forgot Password
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-[#2563EB] to-[#3B82F6] hover:from-[#3B82F6] hover:to-[#2563EB] text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Logging in...
                </div>
              ) : (
                "Login"
              )}
            </button>
          </form>

          <div className="my-6 flex items-center">
            <div className="flex-1 border-t border-white/20"></div>
            <span className="px-3 text-[#8A9BA8] text-sm">or</span>
            <div className="flex-1 border-t border-white/20"></div>
          </div>

          <div className="text-center">
            <span className="text-[#B8C5D1] text-sm">Don&apos;t have an account? </span>
            <button
              onClick={handleSignUp}
              className="text-[#2563EB] hover:text-[#3B82F6] text-sm font-medium transition-colors"
            >
              Sign up
            </button>
          </div>
        </div>
      </div>

      <div className="pb-4 text-center relative z-10">
        <p className="text-[#8A9BA8] text-xs">PQU &copy; {new Date().getFullYear()} - All rights reserved</p>
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="h-screen-safe to-[#1E3A5F] flex flex-col justify-center items-center">
          <Spinner />
        </main>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
