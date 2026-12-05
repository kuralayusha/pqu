"use client";

import { useState, useEffect } from "react";
import PullToRefresh from "./PullToRefresh";

interface PullToRefreshWrapperProps {
  children: React.ReactNode;
}

export default function PullToRefreshWrapper({ children }: PullToRefreshWrapperProps) {
  const [isProfilePanelOpen, setIsProfilePanelOpen] = useState(false);

  useEffect(() => {
    const handleProfilePanelOpen = () => {
      setIsProfilePanelOpen(true);
    };

    const handleProfilePanelClose = () => {
      setIsProfilePanelOpen(false);
    };

    window.addEventListener("profile-panel-open", handleProfilePanelOpen);
    window.addEventListener("profile-panel-close", handleProfilePanelClose);

    return () => {
      window.removeEventListener("profile-panel-open", handleProfilePanelOpen);
      window.removeEventListener("profile-panel-close", handleProfilePanelClose);
    };
  }, []);

  const handleRefresh = async () => {
    window.location.reload();
  };

  return (
    <PullToRefresh
      onRefresh={handleRefresh}
      threshold={100}
      maxPullDistance={150}
      enabled={!isProfilePanelOpen}
    >
      {children}
    </PullToRefresh>
  );
}
