"use client";

import { useState, useEffect } from "react";

interface SpinnerProps {
  size?: "sm" | "md" | "lg";
}

export default function Spinner({ size = "md" }: SpinnerProps) {
  const [animationsDisabled, setAnimationsDisabled] = useState<boolean | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);

    const savedAnimationSetting = localStorage.getItem("disable-animations");
    setAnimationsDisabled(savedAnimationSetting === "true");
  }, []);

  if (!isHydrated || animationsDisabled === null) {
    return null;
  }

  if (animationsDisabled) {
    return (
      <div className="text-center">
        <div className="text-white text-lg font-medium">Loading...</div>
      </div>
    );
  }

  const sizeClasses = {
    sm: "w-4 h-4 border-2",
    md: "w-16 h-16 border-4",
    lg: "w-24 h-24 border-6",
  };

  return (
    <div className="relative">
      <div className={`${sizeClasses[size]} border-white/20 border-t-white rounded-full animate-spin`}></div>
      <div
        className={`absolute inset-0 ${sizeClasses[size]} border-transparent border-r-[#3B82F6] rounded-full animate-spin animation-delay-300`}
      ></div>
    </div>
  );
}
