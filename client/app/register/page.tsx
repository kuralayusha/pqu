"use client";

import { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, User, Lock, CheckCircle } from "lucide-react";
import { register } from "@/lib/auth";

interface FormData {
  displayName: string;
  email: string;
  password: string;
  passwordConfirm: string;
}

interface FormErrors {
  displayName?: string;
  email?: string;
  password?: string;
  passwordConfirm?: string;
}

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    displayName: "",
    email: "",
    password: "",
    passwordConfirm: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isEmailSent, setIsEmailSent] = useState(false);

  const router = useRouter();

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.displayName.trim()) {
      newErrors.displayName = "Display name is required";
    }

    if (!formData.email) {
      newErrors.email = "Invalid email address";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Invalid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password must be at least 6 characters";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!formData.passwordConfirm) {
      newErrors.passwordConfirm = "Passwords do not match";
    } else if (formData.password !== formData.passwordConfirm) {
      newErrors.passwordConfirm = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await register(
        formData.displayName,
        formData.email,
        formData.password,
        formData.passwordConfirm,
      );

      if (!response.data.session) {
        setIsEmailSent(true);
        toast.success("Email sent!");

        setTimeout(() => {
          toast.success("You have accepted the terms of service and privacy policy");
        }, 1000);
      } else {
        toast.success("Registration successful!");

        setTimeout(() => {
          toast.success("You have accepted the terms of service and privacy policy");
        }, 1000);

        setTimeout(() => {
          const redirectPath = "/home";

          window.location.href = redirectPath;
        }, 2500);
      }
    } catch (error: any) {
      console.error("❌ Register error:", error);
      toast.error(error.message || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  if (isEmailSent) {
    return (
      <main className="min-h-screen to-[#1E3A5F] flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute w-96 h-96 rounded-full opacity-40 animate-pulse"
            style={{
              background: "radial-gradient(circle, rgba(34, 197, 94, 0.6) 0%, transparent 70%)",
              top: "20%",
              left: "10%",
              filter: "blur(20px)",
            }}
          />
          <div
            className="absolute w-80 h-80 rounded-full opacity-30 animate-pulse"
            style={{
              background: "radial-gradient(circle, rgba(59, 130, 246, 0.5) 0%, transparent 70%)",
              bottom: "20%",
              right: "10%",
              filter: "blur(25px)",
              animationDelay: "1s",
            }}
          />
        </div>

        <div className="max-w-md w-full mx-4 relative z-10">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 shadow-2xl text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
            </div>

            <h1 className="text-2xl font-bold text-white mb-4">{"Email sent!"}</h1>

            <p className="text-gray-300 mb-6 leading-relaxed">
              {"A verification link has been sent to your email address. Please check your email."}
            </p>

            <div className="space-y-4">
              <button
                onClick={() => {
                  window.location.href = "/";
                }}
                className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105"
              >
                {"Login"}
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen to-[#1E3A5F] flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute w-96 h-96 rounded-full opacity-60 animate-spotlight-1"
          style={{
            background:
              "radial-gradient(circle, rgba(236, 72, 153, 0.9) 0%, rgba(236, 72, 153, 0.6) 25%, rgba(236, 72, 153, 0.3) 50%, transparent 80%)",
            filter: "blur(15px)",
            top: "5%",
            left: "-15%",
          }}
        />
        <div
          className="absolute w-80 h-80 rounded-full opacity-70 animate-spotlight-2"
          style={{
            background:
              "radial-gradient(circle, rgba(147, 51, 234, 0.8) 0%, rgba(147, 51, 234, 0.5) 30%, rgba(147, 51, 234, 0.2) 60%, transparent 85%)",
            filter: "blur(20px)",
            top: "15%",
            right: "-10%",
          }}
        />
        <div
          className="absolute w-88 h-88 rounded-full opacity-65 animate-spotlight-3"
          style={{
            background:
              "radial-gradient(circle, rgba(34, 197, 94, 0.9) 0%, rgba(34, 197, 94, 0.6) 20%, rgba(34, 197, 94, 0.3) 45%, transparent 75%)",
            filter: "blur(18px)",
            bottom: "10%",
            left: "5%",
          }}
        />
      </div>

      <div className="flex items-center justify-center pt-8 pb-4 px-4 relative z-10">
        <div className="flex flex-col items-center">
          <h1 className="text-3xl font-bold text-white mb-2">{"Welcome to PQU"}</h1>
          <p className="text-gray-300 text-center max-w-md">{"Listen. Feel. Share."}</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 pb-8">
        <div className="max-w-md w-full">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-6 text-center">{"Register"}</h2>

            <form onSubmit={handleRegister} className="space-y-5">
              <div>
                <label htmlFor="displayName" className="block text-sm font-medium text-gray-300 mb-2">
                  {"Display Name"}
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    id="displayName"
                    name="displayName"
                    value={formData.displayName}
                    onChange={handleInputChange}
                    placeholder={"Your full name"}
                    className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                      errors.displayName
                        ? "border-red-500 focus:ring-red-500/50"
                        : "border-white/30 focus:border-blue-500 focus:ring-blue-500/50"
                    }`}
                    disabled={isLoading}
                  />
                </div>
                {errors.displayName && <p className="text-red-400 text-sm mt-1">{errors.displayName}</p>}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                  {"Email"}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder={"example@email.com"}
                    className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                      errors.email
                        ? "border-red-500 focus:ring-red-500/50"
                        : "border-white/30 focus:border-blue-500 focus:ring-blue-500/50"
                    }`}
                    disabled={isLoading}
                  />
                </div>
                {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                  {"Password"}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder={"At least 6 characters"}
                    className={`w-full pl-10 pr-12 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                      errors.password
                        ? "border-red-500 focus:ring-red-500/50"
                        : "border-white/30 focus:border-blue-500 focus:ring-blue-500/50"
                    }`}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-red-400 text-sm mt-1">{errors.password}</p>}
              </div>

              <div>
                <label htmlFor="passwordConfirm" className="block text-sm font-medium text-gray-300 mb-2">
                  {"Confirm Password"}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type={showPasswordConfirm ? "text" : "password"}
                    id="passwordConfirm"
                    name="passwordConfirm"
                    value={formData.passwordConfirm}
                    onChange={handleInputChange}
                    placeholder={"At least 6 characters"}
                    className={`w-full pl-10 pr-12 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                      errors.passwordConfirm
                        ? "border-red-500 focus:ring-red-500/50"
                        : "border-white/30 focus:border-blue-500 focus:ring-blue-500/50"
                    }`}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                    title={showPasswordConfirm ? "Hide password" : "Show password"}
                  >
                    {showPasswordConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.passwordConfirm && (
                  <p className="text-red-400 text-sm mt-1">{errors.passwordConfirm}</p>
                )}
              </div>

              <div className="text-center text-sm text-gray-300 leading-relaxed">
                <p>
                  By registering, you agree to our{" "}
                  <Link
                    href="/privacy-policy"
                    className="text-blue-400 hover:text-blue-300 underline transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {"Privacy Policy"}
                  </Link>{" "}
                  {" and "}
                  <Link
                    href="/terms-of-service"
                    className="text-blue-400 hover:text-blue-300 underline transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {"Terms of Service"}
                  </Link>
                  .
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg hover:shadow-xl"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    {"Processing..."}
                  </div>
                ) : (
                  "Register"
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-300">
                {"Already have an account?"}{" "}
                <Link href="/" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                  {"Login"}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
