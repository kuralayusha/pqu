"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import Image from "next/image";
import { checkAuthStatus } from "@/lib/auth";
import { logout } from "@/lib/auth";
import AddSong from "./AddSong";
import Settings from "./Settings";
import GlobalPlaylist from "./GlobalPlaylist";
import Spinner from "@/components/Spinner";
import ProfilePanel from "@/components/ProfilePanel";
import { PLAYLIST_URL } from "@/lib/config";

export default function Global() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [activeTab, setActiveTab] = useState("pqu-playlist");
  const [isHydrated, setIsHydrated] = useState(false);
  const [isProfilePanelOpen, setIsProfilePanelOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | undefined>();

  const handleTabChange = (newTab: string) => {
    window.scrollTo({ top: 0, behavior: "smooth" });

    setActiveTab(newTab);
    localStorage.setItem("pqu-active-tab", newTab);
  };

  useEffect(() => {
    setIsHydrated(true);

    const savedTab = localStorage.getItem("pqu-active-tab");
    if (savedTab && ["pqu-playlist", "add-song", "my-songs"].includes(savedTab)) {
      setActiveTab(savedTab);
    }

    const checkAuth = async () => {
      try {
        const authStatus = await checkAuthStatus();
        if (authStatus.isAuthenticated) {
          setIsAuthenticated(true);
          setIsAuthChecking(false);
        } else {
          setIsAuthenticated(false);
          setIsAuthChecking(false);

          logout();
        }
      } catch (error) {
        console.error("Auth check error:", error);
        setIsAuthenticated(false);
        setIsAuthChecking(false);
        logout();
      }
    };

    checkAuth();

    const handleOpenProfilePanel = (event: CustomEvent) => {
      setSelectedUserId(event.detail.userId);

      setIsProfilePanelOpen(true);
    };

    const handleOpenUserProfile = (event: CustomEvent) => {
      setSelectedUserId(event.detail.userId);
      setIsProfilePanelOpen(true);
    };

    const handleUpdateProfilePanelUser = (event: CustomEvent) => {
      setSelectedUserId(event.detail.userId);
    };

    window.addEventListener("open-profile-panel", handleOpenProfilePanel as EventListener);

    window.addEventListener("open-user-profile", handleOpenUserProfile as EventListener);

    window.addEventListener("update-profile-panel-user", handleUpdateProfilePanelUser as EventListener);

    return () => {
      window.removeEventListener("open-profile-panel", handleOpenProfilePanel as EventListener);
      window.removeEventListener("open-user-profile", handleOpenUserProfile as EventListener);
      window.removeEventListener("update-profile-panel-user", handleUpdateProfilePanelUser as EventListener);
    };
  }, []);

  if (!isHydrated) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-[#172B4D] via-[#1a2238] to-[#0E1E36] flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white/60"></div>
      </main>
    );
  }

  if (isAuthChecking) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-[#172B4D] via-[#1a2238] to-[#0E1E36] flex flex-col items-center justify-center p-4">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <Image src="/applogo.png" alt="Music Icon" width={48} height={48} className="mr-3 opacity-80" />
            <h1 className="text-3xl font-bold text-white">Global Playlist</h1>
          </div>
        </div>

        <Spinner />

        <div className="mt-6 text-center">
          <p className="text-white text-lg font-medium mb-2">Verifying login...</p>
          <p className="text-white/60 text-sm max-w-sm">Checking your session</p>
        </div>

        <div className="flex space-x-2 mt-8">
          <div className="w-2 h-2 bg-white/40 rounded-full animate-pulse"></div>
          <div className="w-2 h-2 bg-white/40 rounded-full animate-pulse animation-delay-200"></div>
          <div className="w-2 h-2 bg-white/40 rounded-full animate-pulse animation-delay-400"></div>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <main className="min-h-screen flex flex-col items-center mb-[50px]">
      <div className="w-full max-w-lg mb-8 px-4 sm:px-0 sticky z-50" style={{ top: "1rem" }}>
        <div className="relative bg-white/5 backdrop-blur-sm rounded-2xl p-2 border border-white/10">
          <div
            className="absolute top-2 bottom-2 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] rounded-xl transition-all duration-300 ease-out shadow-lg"
            style={{
              width: "calc(33.33% - 4px)",
              left: "8px",
              transform: `translateX(${
                activeTab === "pqu-playlist"
                  ? "0%"
                  : activeTab === "add-song"
                    ? "100%"
                    : activeTab === "my-songs"
                      ? "200%"
                      : "0%"
              })`,
            }}
          />

          <div className="relative flex">
            <button
              onClick={() => handleTabChange("pqu-playlist")}
              className={`flex-1 py-3 px-2 sm:px-4 text-sm font-medium rounded-xl transition-all duration-200 relative z-10 ${
                activeTab === "pqu-playlist" ? "text-white" : "text-white/70 hover:text-white/90"
              }`}
            >
              <span className="flex items-center justify-center">
                <svg
                  className="w-5 h-5 sm:w-4 sm:h-4 sm:mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                  />
                </svg>
                <span className="hidden sm:inline">PQU</span>
              </span>
            </button>

            <button
              onClick={() => handleTabChange("add-song")}
              className={`flex-1 py-3 px-2 sm:px-4 text-sm font-medium rounded-xl transition-all duration-200 relative z-10 ${
                activeTab === "add-song" ? "text-white" : "text-white/70 hover:text-white/90"
              }`}
            >
              <span className="flex items-center justify-center">
                <svg
                  className="w-5 h-5 sm:w-4 sm:h-4 sm:mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="hidden sm:inline">Add Song</span>
              </span>
            </button>

            <button
              onClick={() => handleTabChange("my-songs")}
              className={`flex-1 py-3 px-2 sm:px-4 text-sm font-medium rounded-xl transition-all duration-200 relative z-10 ${
                activeTab === "my-songs" ? "text-white" : "text-white/70 hover:text-white/90"
              }`}
            >
              <span className="flex items-center justify-center">
                <svg
                  className="w-5 h-5 sm:w-4 sm:h-4 sm:mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <span className="hidden sm:inline">Settings</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="w-full max-w-lg px-4 sm:px-0 pt-4">
        {activeTab === "pqu-playlist" && <GlobalPlaylist playlistUrl={PLAYLIST_URL} />}
        {activeTab === "add-song" && <AddSong />}
        {activeTab === "my-songs" && <Settings />}
      </div>

      <ProfilePanel
        isOpen={isProfilePanelOpen}
        onClose={() => {
          setIsProfilePanelOpen(false);
          setSelectedUserId(undefined);
        }}
        userId={selectedUserId}
      />
    </main>
  );
}
