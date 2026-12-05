"use client";

import { useEffect, useState } from "react";
import { getCurrentUser, logout } from "@/lib/auth";

type CommentSort = "default" | "recent" | "mostLiked";

export default function Settings() {
  const [animationsDisabled, setAnimationsDisabled] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [defaultAnonymous, setDefaultAnonymous] = useState(false);
  const [commentSortType, setCommentSortType] = useState<CommentSort>("default");
  const [isPreferencesCollapsed, setIsPreferencesCollapsed] = useState(true);
  const [isApplicationPreferencesCollapsed, setIsApplicationPreferencesCollapsed] = useState(true);
  const [isAccountSettingsCollapsed, setIsAccountSettingsCollapsed] = useState(true);

  useEffect(() => {
    setAnimationsDisabled(localStorage.getItem("disable-animations") === "true");
    setDarkMode(localStorage.getItem("dark-mode") !== "false");
    setDefaultAnonymous(localStorage.getItem("default-anonymous") === "true");
    const saved = localStorage.getItem("comment-sort-type") as CommentSort | null;
    if (saved && ["default", "recent", "mostLiked"].includes(saved)) setCommentSortType(saved);
    else localStorage.setItem("comment-sort-type", "default");
  }, []);

  const handleAnimationToggle = (disabled: boolean) => {
    setAnimationsDisabled(disabled);
    localStorage.setItem("disable-animations", String(disabled));
    document.body.classList.toggle("animations-disabled", disabled);
  };

  const handleThemeToggle = (isDark: boolean) => {
    setDarkMode(isDark);
    localStorage.setItem("dark-mode", String(isDark));
    document.body.classList.toggle("light-theme", !isDark);
  };

  const handleAnonymousToggle = (isAnonymous: boolean) => {
    setDefaultAnonymous(isAnonymous);
    localStorage.setItem("default-anonymous", String(isAnonymous));
  };

  const handleCommentSortTypeChange = (sortType: CommentSort) => {
    setCommentSortType(sortType);
    localStorage.setItem("comment-sort-type", sortType);
  };

  const handleSafeLogout = () => logout();

  const handleVisitProfile = () => {
    const user = getCurrentUser();
    if (user) window.dispatchEvent(new CustomEvent("open-profile-panel", { detail: { userId: user.id } }));
  };

  return (
    <div className="animate-in fade-in-0 slide-in-from-bottom-2 duration-300 min-h-[100dvh]">
      <div className="backdrop-blur-sm rounded-2xl max-w-4xl mx-auto ">
        <div className="bg-white/5 border border-white/10 rounded-xl mb-4">
          <button
            onClick={() => setIsAccountSettingsCollapsed(!isAccountSettingsCollapsed)}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors duration-200 rounded-xl"
          >
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <div>
                <div className="text-white text-base font-medium">Account Settings</div>
                <div className="text-white/60 text-sm mt-1">Account management and security settings</div>
              </div>
            </div>
            <svg
              className={`w-5 h-5 text-white/70 transition-transform duration-200 ${
                isAccountSettingsCollapsed ? "rotate-0" : "rotate-180"
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <div
            className={`overflow-hidden transition-all duration-300 ease-in-out ${
              isAccountSettingsCollapsed ? "max-h-0" : "max-h-[200px]"
            }`}
          >
            <div className="p-3 sm:p-4">
              <button
                onClick={handleVisitProfile}
                className="w-full bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/50 hover:border-blue-500/70 text-blue-200 hover:text-white p-3 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 mb-4"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <span className="font-medium">Visit Profile</span>
              </button>

              <button
                onClick={handleSafeLogout}
                className="w-full bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 hover:border-red-500/70 text-red-200 hover:text-white p-3 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
                <span className="font-medium">Safe Logout</span>
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl mb-4">
          <button
            onClick={() => setIsApplicationPreferencesCollapsed(!isApplicationPreferencesCollapsed)}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors duration-200 rounded-xl"
          >
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <svg
                  className="w-6 h-6 text-purple-400"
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
              </div>
              <div>
                <div className="text-white text-base font-medium">Application Preferences</div>
                <div className="text-white/60 text-sm mt-1">
                  Language, privacy, theme and animation settings
                </div>
              </div>
            </div>
            <svg
              className={`w-5 h-5 text-white/70 transition-transform duration-200 ${
                isApplicationPreferencesCollapsed ? "rotate-0" : "rotate-180"
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <div
            className={`overflow-hidden transition-all duration-300 ease-in-out ${
              isApplicationPreferencesCollapsed ? "max-h-0" : "max-h-[800px]"
            }`}
          >
            <div className="p-3 sm:p-4 space-y-4">
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1 mr-4">
                    <div className="flex-shrink-0">
                      <svg
                        className="w-5 h-5 text-pink-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                    </div>
                    <div>
                      <div className="text-white text-sm font-medium mb-1">Default Anonymous Adding</div>
                      <div className="text-white/60 text-xs mb-2">
                        Automatically check anonymous option when adding songs
                      </div>
                      <div className="text-white/50 text-xs">
                        This setting will only be saved to this browser
                      </div>
                    </div>
                  </div>

                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={defaultAnonymous}
                      onChange={(e) => handleAnonymousToggle(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                  </label>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1 mr-4">
                    <div className="flex-shrink-0">
                      <svg
                        className="w-5 h-5 text-indigo-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                    </div>
                    <div>
                      <div className="text-white text-sm font-medium mb-1">Disable All Animations</div>
                      <div className="text-white/60 text-xs mb-2">
                        All animations, transitions and hover effects will be disabled
                      </div>
                      <div className="text-white/50 text-xs">
                        This setting will only be saved to this browser
                      </div>
                    </div>
                  </div>

                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={animationsDisabled}
                      onChange={(e) => handleAnimationToggle(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                  </label>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="flex-shrink-0">
                    <svg
                      className="w-5 h-5 text-cyan-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="text-white text-sm font-medium mb-1">Comment Sort Type</div>
                    <div className="text-white/60 text-xs mb-2">Choose how you want to sort comments</div>
                    <div className="text-white/50 text-xs">
                      This setting will only be saved to this browser
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <select
                    value={commentSortType}
                    onChange={(e) =>
                      handleCommentSortTypeChange(e.target.value as "default" | "recent" | "mostLiked")
                    }
                    className="w-full appearance-none bg-white/10 border border-white/20 rounded-xl px-4 py-3 pr-10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all duration-200"
                  >
                    <option value="default" className="bg-gray-800 text-white">
                      Default (Oldest)
                    </option>
                    <option value="recent" className="bg-gray-800 text-white">
                      Recent
                    </option>
                    <option value="mostLiked" className="bg-gray-800 text-white">
                      Most Liked
                    </option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                    <svg
                      className="w-5 h-5 text-white/50"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
