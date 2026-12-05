"use client";

import { useState, useEffect, useRef } from "react";
import { profileService, ProfileData } from "@/lib/api/profileService";
import { followService, FollowStatus } from "@/lib/api/followService";
import { getCurrentUser } from "@/lib/auth";
import toast from "react-hot-toast";
import Spinner from "./Spinner";

interface ProfilePanelProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
}

export default function ProfilePanel({ isOpen, onClose, userId }: ProfilePanelProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [passwordRevealed, setPasswordRevealed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [startY, setStartY] = useState(0);
  const [currentY, setCurrentY] = useState(0);
  const [isClosing, setIsClosing] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const [userSongs, setUserSongs] = useState<any[]>([]);
  const [songsLoading, setSongsLoading] = useState(false);
  const [songsError, setSongsError] = useState<string | null>(null);
  const [songsOffset, setSongsOffset] = useState(0);
  const [hasMoreSongs, setHasMoreSongs] = useState(true);
  const [expandedSongs, setExpandedSongs] = useState<Set<string>>(new Set());
  const SONGS_PER_PAGE = 10;

  const [togglingAnonymous, setTogglingAnonymous] = useState<Set<string>>(new Set());

  const [showAnonymousComments, setShowAnonymousComments] = useState(true);

  const [showEditModal, setShowEditModal] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  const [followStatus, setFollowStatus] = useState<FollowStatus | null>(null);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [showFollowModal, setShowFollowModal] = useState(false);
  const [followList, setFollowList] = useState<any[]>([]);
  const [followListLoading, setFollowListLoading] = useState(false);
  const [followListType, setFollowListType] = useState<"followers" | "following">("followers");

  const handleUserProfileClick = (targetUserId: string) => {
    setShowFollowModal(false);

    const loadNewUserProfile = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setSongsLoading(false);
        setSongsError(null);
        setUserSongs([]);
        setSongsOffset(0);
        setHasMoreSongs(true);
        setExpandedSongs(new Set());
        setTogglingAnonymous(new Set());
        setShowAnonymousComments(true);
        setShowEditModal(false);
        setNewUsername("");
        setUpdateError(null);
        setIsUpdating(false);
        setPasswordRevealed(false);
        setFollowStatus(null);
        setFollowList([]);
        setFollowListLoading(false);

        const user = getCurrentUser();
        if (!user) {
          setError("Your session has expired");
          return;
        }

        const data = await profileService.getProfileById(targetUserId);
        setProfileData(data);

        await loadUserSongs(0, false);

        if (!data.isOwnProfile) {
          try {
            const followData = await followService.checkFollowStatus(targetUserId);
            setFollowStatus(followData);
          } catch (error) {
            console.error("Follow status check error:", error);
          }
        }
      } catch (err: any) {
        console.error("Profile load error:", err);
        setError(err.message || "Failed to load profile data");
      } finally {
        setIsLoading(false);
      }
    };

    window.dispatchEvent(
      new CustomEvent("update-profile-panel-user", {
        detail: { userId: targetUserId },
      }),
    );

    loadNewUserProfile();
  };

  const loadUserSongs = async (currentOffset: number = 0, append: boolean = false) => {
    if (!userId) return;

    try {
      if (!append) {
        setSongsLoading(true);
        setSongsError(null);
      }

      const response = await profileService.getProfileSongs(
        userId,
        SONGS_PER_PAGE,
        currentOffset,
        "created_at",
        "desc",
      );

      const newSongs = response.data?.songs || [];

      if (newSongs.length < SONGS_PER_PAGE) {
        setHasMoreSongs(false);
      }

      if (append) {
        setUserSongs((prev) => [...prev, ...newSongs]);
      } else {
        setUserSongs(newSongs);
      }
    } catch (err: any) {
      console.error("User songs load error:", err);
      setSongsError(err.message || "Failed to load user songs");
      if (!append) {
        setUserSongs([]);
      }
    } finally {
      setSongsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && userId) {
      setProfileData(null);
      setUserSongs([]);
      setError(null);
      setSongsError(null);
      setSongsOffset(0);
      setHasMoreSongs(true);
      setExpandedSongs(new Set());
      setTogglingAnonymous(new Set());
      setShowAnonymousComments(true);
      setShowEditModal(false);
      setNewUsername("");
      setUpdateError(null);
      setIsUpdating(false);
      setPasswordRevealed(false);
      setFollowStatus(null);
      setShowFollowModal(false);
      setFollowList([]);
      setFollowListLoading(false);

      setIsOpening(false);

      const fetchProfile = async () => {
        try {
          setIsLoading(true);
          setError(null);
          setSongsLoading(false);
          setSongsError(null);

          const user = getCurrentUser();
          if (!user) {
            setError("Your session has expired");
            return;
          }

          const data = await profileService.getProfileById(userId);
          setProfileData(data);

          await loadUserSongs(0, false);

          if (!data.isOwnProfile) {
            try {
              const followData = await followService.checkFollowStatus(userId);
              setFollowStatus(followData);
            } catch (error) {
              console.error("Follow status check error:", error);
            }
          }
        } catch (err: any) {
          console.error("Profile load error:", err);
          setError(err.message || "Failed to load profile data");
        } finally {
          setIsLoading(false);
        }
      };

      fetchProfile();
    }
  }, [isOpen, userId]);

  useEffect(() => {
    if (isOpen) {
      window.dispatchEvent(new CustomEvent("profile-panel-open"));
    } else {
      window.dispatchEvent(new CustomEvent("profile-panel-close"));
    }
  }, [isOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touchY = e.touches[0].clientY;
    const panelTop = panelRef.current?.getBoundingClientRect().top || 0;
    const touchRelativeToPanel = touchY - panelTop;

    if (touchRelativeToPanel <= 100) {
      setIsDragging(true);
      setStartY(e.touches[0].clientY);
      setCurrentY(e.touches[0].clientY);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;

    const currentYPos = e.touches[0].clientY;
    setCurrentY(currentYPos);

    const deltaY = currentYPos - startY;

    if (deltaY > 50) {
      handleClose();
      setIsDragging(false);
    }
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setProfileData(null);
      setUserSongs([]);
      setError(null);
      setSongsError(null);
      setSongsOffset(0);
      setHasMoreSongs(true);
      setExpandedSongs(new Set());
      setTogglingAnonymous(new Set());
      setShowAnonymousComments(true);
      setShowEditModal(false);
      setNewUsername("");
      setUpdateError(null);
      setIsUpdating(false);
      setPasswordRevealed(false);
      setIsLoading(true);

      onClose();
      setIsClosing(false);
    }, 500);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const handleOpenEditModal = () => {
    setNewUsername(profileData?.profileData.display_name || "");
    setShowEditModal(true);
    setUpdateError(null);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setNewUsername("");
    setUpdateError(null);
  };

  const handleUpdateUsername = async () => {
    if (!newUsername.trim()) {
      setUpdateError("Username cannot be empty.");
      return;
    }

    if (newUsername === profileData?.profileData.display_name) {
      setUpdateError("New username cannot be the same as your current username.");
      return;
    }

    try {
      setIsUpdating(true);
      setUpdateError(null);

      await profileService.updateUsername(newUsername);

      const updatedData = await profileService.getProfileById(userId!);
      setProfileData(updatedData);

      setShowEditModal(false);
      setNewUsername("");

      toast.success("Your username has been updated successfully!");
    } catch (error: any) {
      console.error("Username update error:", error);
      setUpdateError(error.message || "Error updating username");
    } finally {
      setIsUpdating(false);
    }
  };

  const canEditUsername = profileData?.isOwnProfile && profileData?.profileData.can_change_username;

  const getRemainingDays = () => {
    if (!profileData?.profileData.last_name_change) return 0;
    return Math.ceil(
      7 -
        (new Date().getTime() - new Date(profileData.profileData.last_name_change).getTime()) /
          (1000 * 60 * 60 * 24),
    );
  };

  const handleToggleFollow = async () => {
    if (!userId || !followStatus?.canFollow) return;

    try {
      setIsFollowLoading(true);
      const result = await followService.toggleFollow(userId);

      setFollowStatus({
        ...followStatus,
        isFollowing: result.isFollowing,
      });

      if (profileData) {
        const updatedData = await profileService.getProfileById(userId);
        setProfileData(updatedData);
      }

      toast.success(result.isFollowing ? "User followed successfully" : "Unfollowed successfully");
    } catch (error: any) {
      console.error("Toggle follow error:", error);
      toast.error(error.message || "Failed to update follow status");
    } finally {
      setIsFollowLoading(false);
    }
  };

  const loadFollowList = async (type: "followers" | "following") => {
    if (!userId) return;

    try {
      setFollowListType(type);
      setShowFollowModal(true);
      setFollowListLoading(true);

      const response =
        type === "followers"
          ? await followService.getFollowers(userId, 20, 0)
          : await followService.getFollowing(userId, 20, 0);

      setFollowList(type === "followers" ? response.followers || [] : response.following || []);
    } catch (error: any) {
      console.error("Load follow list error:", error);
      toast.error(error.message || "Failed to load list");
    } finally {
      setFollowListLoading(false);
    }
  };

  const toggleCommentExpanded = (songId: string) => {
    const newExpandedSongs = new Set(expandedSongs);
    if (newExpandedSongs.has(songId)) {
      newExpandedSongs.delete(songId);
    } else {
      newExpandedSongs.add(songId);
    }
    setExpandedSongs(newExpandedSongs);
  };

  const toggleAnonymousStatus = async (commentId: string, currentAnonymous: boolean) => {
    try {
      const newTogglingSet = new Set(togglingAnonymous);
      newTogglingSet.add(commentId);
      setTogglingAnonymous(newTogglingSet);

      await profileService.toggleAnonymous(commentId, !currentAnonymous);

      setUserSongs((prevSongs) => {
        return prevSongs.map((song: any) => ({
          ...song,
          comments: song.comments.map((comment: any) =>
            comment.uniq_id === commentId ? { ...comment, isAnonim: !currentAnonymous } : comment,
          ),
        }));
      });

      toast.success(
        !currentAnonymous ? "Your comment has been marked as Unknown User" : "Your comment is now public",
      );
    } catch (error: any) {
      console.error("Anonymous toggle error:", error);
      toast.error(error.message || "Unknown User status could not be changed");
    } finally {
      const newTogglingSet = new Set(togglingAnonymous);
      newTogglingSet.delete(commentId);
      setTogglingAnonymous(newTogglingSet);
    }
  };

  if (!isOpen && !isClosing) return null;

  const shouldShowPanel = isOpen || isClosing;
  if (!shouldShowPanel) return null;

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/50 z-60 transition-opacity duration-500 ease-in-out ${
          isOpen && !isClosing ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleClose}
      />

      <div
        ref={panelRef}
        className={`fixed bottom-0 left-0 right-0 md:left-1/2 md:transform md:-translate-x-1/2 w-full max-w-[512px] h-[85vh] md:h-[80vh] bg-gradient-to-br from-[#172B4D] via-[#1a2238] to-[#0E1E36] rounded-t-3xl z-60 transition-all duration-500 ease-in-out ${
          isOpen && !isClosing ? "translate-y-0" : "translate-y-full"
        }`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-12 h-1 bg-white/30 rounded-full" />
        </div>

        <div className="h-full overflow-y-auto px-4 md:px-6 pb-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Spinner />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-full space-y-4">
              <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-6 max-w-md">
                <div className="flex flex-col items-center space-y-4 text-center">
                  <svg
                    className="w-16 h-16 text-red-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div>
                    <h3 className="text-white font-semibold text-xl mb-2">{"Something went wrong"}</h3>
                    <p className="text-white/80 text-sm mb-4">{error}</p>
                    <button
                      onClick={() => {
                        setError(null);
                        setIsLoading(true);

                        if (userId) {
                          handleUserProfileClick(userId);
                        }
                      }}
                      className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center space-x-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        />
                      </svg>
                      <span>{"Retry"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : !profileData ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-white/60 text-center">
                <p>{"No profile data available"}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center overflow-hidden">
                      {profileData.profileData.profile_image_url ? (
                        <img
                          src={profileData.profileData.profile_image_url}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <svg
                          className="w-8 h-8 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 space-y-2">
                    {(profileData.isOwnProfile || profileData.profileData.display_name) && (
                      <div>
                        <label className="block text-xs font-medium text-white/60 mb-1">
                          {"Display Name"}
                        </label>
                        <div className="flex items-center space-x-2">
                          <p className="text-white text-base font-semibold">
                            {profileData.profileData.display_name || "No display name"}
                          </p>
                          {profileData.isOwnProfile && (
                            <button
                              onClick={handleOpenEditModal}
                              disabled={!canEditUsername}
                              className={`p-1 rounded-lg transition-colors duration-200 ${
                                canEditUsername
                                  ? "text-white/60 hover:text-white hover:bg-white/10"
                                  : "text-white/30 cursor-not-allowed"
                              }`}
                              title={
                                canEditUsername
                                  ? "Edit Username"
                                  : profileData.profileData.last_name_change
                                    ? `You can change your username in ${getRemainingDays()} days`
                                    : "Edit Username"
                              }
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                              </svg>
                            </button>
                          )}
                        </div>
                        {profileData.isOwnProfile &&
                          !canEditUsername &&
                          profileData.profileData.last_name_change && (
                            <p className="text-orange-400 text-xs mt-1">
                              {`You can change your username in ${getRemainingDays()} days`}
                            </p>
                          )}
                      </div>
                    )}

                    {!profileData.isOwnProfile && followStatus && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={handleToggleFollow}
                          disabled={isFollowLoading || !followStatus.canFollow}
                          style={{
                            position: "fixed",
                            top: "2rem",
                            right: "2rem",
                            height: "30px",
                            borderRadius: "1rem",
                            padding: "0.5rem",
                            backgroundColor: "transparent",

                            color: "white",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            backdropFilter: "blur(5px)",
                            boxShadow: "0 0 3px rgba(255, 255, 255, 0.5)",
                          }}
                        >
                          {isFollowLoading ? (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          ) : followStatus.isFollowing ? (
                            <>
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                style={{
                                  marginRight: "0.5rem",
                                }}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                              <span className="text-white/80" style={{ fontSize: "14px !important" }}>
                                {"Unfollow"}
                              </span>
                            </>
                          ) : (
                            <>
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                style={{
                                  marginRight: "0.5rem",
                                }}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 4v16m8-8H4"
                                />
                              </svg>
                              <span className="text-white/80" style={{ fontSize: "14px !important" }}>
                                {"Follow"}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {profileData.isOwnProfile && profileData.profileData.email && (
                      <div>
                        <div className="flex items-center space-x-1 mb-1">
                          <label className="text-xs font-medium text-white/60">{"Email"}</label>
                          <svg
                            className="w-3 h-3 text-blue-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        </div>
                        <p className="text-white/80 text-xs">{profileData.profileData.email}</p>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">{"Join Date"}</label>
                      <p className="text-white/80 text-xs">
                        {profileData.profileData.created_at
                          ? new Date(profileData.profileData.created_at).toLocaleDateString()
                          : "-"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div
                  className={`bg-white/5 border border-white/10 rounded-xl p-3 ${
                    profileData.isOwnProfile ? "hover:bg-white/10 transition-colors cursor-pointer" : ""
                  }`}
                  onClick={profileData.isOwnProfile ? () => loadFollowList("followers") : undefined}
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <svg
                        className="w-4 h-4 text-green-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-white">
                        {profileData.profileData.followers_count || 0}
                      </p>
                      <p className="text-white/60 text-xs">{"Followers"}</p>
                    </div>
                  </div>
                </div>

                <div
                  className={`bg-white/5 border border-white/10 rounded-xl p-3 ${
                    profileData.isOwnProfile ? "hover:bg-white/10 transition-colors cursor-pointer" : ""
                  }`}
                  onClick={profileData.isOwnProfile ? () => loadFollowList("following") : undefined}
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                      <svg
                        className="w-4 h-4 text-purple-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-white">
                        {profileData.profileData.following_count || 0}
                      </p>
                      <p className="text-white/60 text-xs">{"Following"}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                      <svg
                        className="w-4 h-4 text-blue-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-white">
                        {profileData.profileData.stats?.total_unique_songs || 0}
                      </p>
                      <p className="text-white/60 text-xs">{"Unique Songs"}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                      <svg
                        className="w-4 h-4 text-purple-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-white">
                        {profileData.profileData.stats?.total_entries || 0}
                      </p>
                      <p className="text-white/60 text-xs">{"Total Entries"}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center">
                      <svg
                        className="w-4 h-4 text-orange-400"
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
                      <p className="text-lg font-bold text-white">
                        {profileData.profileData.current_streak || 0}
                      </p>
                      <p className="text-white/60 text-xs">{"Current Streak"}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                      <svg
                        className="w-4 h-4 text-yellow-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-white">
                        {profileData.profileData.best_streak || 0}
                      </p>
                      <p className="text-white/60 text-xs">{"Best Streak"}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3"></div>

              {userSongs.length > 0 && (
                <div className="space-y-4">
                  {profileData?.isOwnProfile && (
                    <div className="flex items-center justify-between">
                      <span className="text-white/60 text-sm">{"Anonymous Comments"}</span>
                      <button
                        onClick={() => setShowAnonymousComments(!showAnonymousComments)}
                        className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          showAnonymousComments
                            ? "bg-orange-500/20 text-orange-200 border border-orange-500/30"
                            : "bg-white/10 text-white/60 border border-white/20"
                        }`}
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d={
                              showAnonymousComments
                                ? "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                : "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                            }
                          />
                        </svg>
                        <span>{showAnonymousComments ? "Show" : "Hide"}</span>
                      </button>
                    </div>
                  )}

                  <div className="space-y-3">
                    {userSongs.map((song: any, index: number) => {
                      const validComments =
                        song.comments?.filter(
                          (comment: any) => comment.comment && comment.comment.trim() !== "",
                        ) || [];

                      const filteredComments = validComments.filter((comment: any) => {
                        if (showAnonymousComments) {
                          return true;
                        }
                        return !comment.isAnonim;
                      });

                      const songKey = song.song_id || index;
                      const isExpanded = expandedSongs.has(songKey);
                      const commentsToShow = isExpanded ? filteredComments : filteredComments.slice(0, 3);

                      return (
                        <div
                          key={song.song_id || index}
                          className="bg-white/5 rounded-xl p-3 border border-white/10"
                        >
                          <div className="flex items-start space-x-3 mb-3">
                            <div className="relative flex-shrink-0">
                              <img
                                src={song.img_url || "/spotify-icon.png"}
                                alt={song.song_name}
                                className="w-12 h-12 rounded object-cover shadow-lg"
                                onError={(e) => {
                                  e.currentTarget.src = "/spotify-icon.png";
                                }}
                              />
                              <div className="absolute -bottom-0.5 -right-0.5 bg-green-500 rounded-full p-0.5">
                                <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.84-.179-.959-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.361 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z" />
                                </svg>
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-white text-sm font-semibold mb-1 truncate leading-tight">
                                {song.song_name}
                              </h4>
                              <p className="text-white/60 text-xs truncate">
                                {song.artist || "Unknown Artist"}
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <div className="flex items-center space-x-1 text-green-400">
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M7.493 18.75c-.425 0-.82-.236-.975-.632A7.48 7.48 0 016 15.375c0-1.75.599-3.358 1.602-4.634.151-.192.373-.309.6-.397.473-.183.89-.514 1.212-.924a9.042 9.042 0 012.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 00.322-1.672V3a.75.75 0 01.75-.75A2.25 2.25 0 0116.5 4.5c0 1.152-.26 2.243-.723 3.218-.266.558-.107 1.282.725 1.282h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 01-2.649 7.521c-.388.482-.987.729-1.605.729H14.23c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 00-1.423-.23h-.777zM2.331 10.977a11.969 11.969 0 00-.831 4.398 12 12 0 00.52 3.507c.26.85 1.084 1.368 1.973 1.368H4.9c.445 0 .72-.498.523-.898a8.963 8.963 0 01-.924-3.977c0-1.708.476-3.305 1.302-4.666.245-.403-.028-.959-.5-.959H4.25c-.832 0-1.612.453-1.918 1.227z" />
                                </svg>
                                <span className="text-green-400 text-xs">{song.total_likes || 0}</span>
                              </div>
                              <div className="flex items-center space-x-1 text-red-400">
                                <svg
                                  className="w-3 h-3 transform rotate-180"
                                  fill="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path d="M7.493 18.75c-.425 0-.82-.236-.975-.632A7.48 7.48 0 016 15.375c0-1.75.599-3.358 1.602-4.634.151-.192.373-.309.6-.397.473-.183.89-.514 1.212-.924a9.042 9.042 0 012.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 00.322-1.672V3a.75.75 0 01.75-.75A2.25 2.25 0 0116.5 4.5c0 1.152-.26 2.243-.723 3.218-.266.558-.107 1.282.725 1.282h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 01-2.649 7.521c-.388.482-.987.729-1.605.729H14.23c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 00-1.423-.23h-.777zM2.331 10.977a11.969 11.969 0 00-.831 4.398 12 12 0 00.52 3.507c.26.85 1.084 1.368 1.973 1.368H4.9c.445 0 .72-.498.523-.898a8.963 8.963 0 01-.924-3.977c0-1.708.476-3.305 1.302-4.666.245-.403-.028-.959-.5-.959H4.25c-.832 0-1.612.453-1.918 1.227z" />
                                </svg>
                                <span className="text-red-400 text-xs">{song.total_dislikes || 0}</span>
                              </div>
                            </div>
                          </div>

                          {filteredComments.length > 0 && (
                            <>
                              <div className="space-y-2">
                                {commentsToShow.map((comment: any, commentIndex: number) => (
                                  <div
                                    key={comment.uniq_id || commentIndex}
                                    className={`bg-white/5 rounded-lg p-2.5 border-l-2 ${
                                      comment.isAnonim
                                        ? "border-orange-400/50 bg-orange-500/5"
                                        : "border-blue-400/50"
                                    }`}
                                  >
                                    <div className="flex items-start justify-between mb-2">
                                      <div className="flex items-center space-x-1.5">
                                        {comment.isAnonim ? null : (
                                          <div
                                            className={`w-5 h-5 rounded-full flex items-center justify-center ${
                                              comment.isAnonim
                                                ? "bg-gradient-to-r from-orange-500 to-red-500"
                                                : "bg-gradient-to-r from-blue-500 to-purple-500"
                                            }`}
                                          >
                                            <span className="text-white text-xs font-medium">
                                              {(comment.display_user_name || comment.user_name || "A")
                                                .charAt(0)
                                                .toUpperCase()}
                                            </span>
                                          </div>
                                        )}
                                        <div className="flex items-center">
                                          <span
                                            className={`text-xs font-medium ${
                                              comment.isAnonim ? "text-orange-200" : "text-white/80"
                                            }`}
                                          >
                                            {comment.isAnonim
                                              ? ""
                                              : comment.display_user_name || comment.user_name || "User"}
                                            {!comment.isAnonim && comment.user_streak && (
                                              <>
                                                <span className="text-white/40 mx-1">|</span>
                                                <span className="text-orange-400 font-medium">
                                                  {comment.user_streak.current_streak}
                                                </span>
                                                <span className="text-orange-400 ml-1">🔥</span>
                                              </>
                                            )}
                                          </span>
                                          {comment.isAnonim && (
                                            <span className="px-1.5 py-0.5 bg-orange-500/20 text-orange-200 text-xs rounded-full border border-orange-500/30">
                                              Unknown User
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                      <div className="flex items-center space-x-1">
                                        <div className="text-white/40 text-xs">
                                          {new Date(comment.created_at).toLocaleDateString("en-US", {
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                          })}
                                        </div>

                                        {profileData?.isOwnProfile &&
                                          comment.user_id === getCurrentUser()?.id && (
                                            <div className="flex items-center space-x-1 ml-1">
                                              <input
                                                type="checkbox"
                                                checked={comment.isAnonim}
                                                onChange={(e) =>
                                                  toggleAnonymousStatus(comment.uniq_id, comment.isAnonim)
                                                }
                                                disabled={togglingAnonymous.has(comment.uniq_id)}
                                                className="w-3 h-3 text-orange-500 bg-white/10 border-white/30 rounded focus:ring-orange-500 focus:ring-2 cursor-pointer"
                                                title={
                                                  comment.isAnonim
                                                    ? "Remove Unknown User status"
                                                    : "Make Unknown User"
                                                }
                                              />
                                            </div>
                                          )}
                                      </div>
                                    </div>
                                    <div
                                      className={`text-sm leading-relaxed ${
                                        comment.isAnonim ? "text-orange-100/80" : "text-white/70"
                                      }`}
                                    >
                                      {comment.comment && comment.comment.length > 50 ? (
                                        <>
                                          {expandedSongs.has(comment.uniq_id)
                                            ? comment.comment
                                            : `${comment.comment.substring(0, 50)}...`}
                                          <button
                                            onClick={() => toggleCommentExpanded(comment.uniq_id)}
                                            className={`ml-2 text-xs font-medium transition-colors underline ${
                                              comment.isAnonim
                                                ? "text-orange-300 hover:text-orange-200"
                                                : "text-blue-400 hover:text-blue-300"
                                            }`}
                                          >
                                            {expandedSongs.has(comment.uniq_id) ? "Show less" : "Read more"}
                                          </button>
                                        </>
                                      ) : (
                                        comment.comment
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {filteredComments.length > 3 && (
                                <button
                                  onClick={() => toggleCommentExpanded(songKey)}
                                  className="mt-3 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors flex items-center space-x-1"
                                >
                                  <span>
                                    {isExpanded
                                      ? "Show less"
                                      : `${filteredComments.length - 3} more comments`}
                                  </span>
                                  <svg
                                    className={`w-4 h-4 transition-transform ${
                                      isExpanded ? "rotate-180" : ""
                                    }`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M19 9l-7 7-7-7"
                                    />
                                  </svg>
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {!songsLoading && hasMoreSongs && (
                    <div className="flex justify-center mt-4">
                      <button
                        onClick={() => {
                          const nextOffset = songsOffset + SONGS_PER_PAGE;
                          setSongsOffset(nextOffset);
                          loadUserSongs(nextOffset, true);
                        }}
                        className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg transition-colors"
                      >
                        {"Load More"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {songsLoading && (
                <div className="flex justify-center items-center py-4">
                  <Spinner />
                </div>
              )}
            </div>
          )}
        </div>

        {showEditModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 border border-white/20 rounded-xl p-6 w-full max-w-md">
              <h3 className="text-white text-xl font-bold mb-4">{"Edit Username"}</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-white/60 text-sm font-medium mb-2">{"New Username"}</label>
                  <input
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-blue-500"
                    placeholder={"Enter your new username"}
                    autoFocus
                  />
                </div>

                {updateError && (
                  <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3">
                    <p className="text-red-300 text-sm">{updateError}</p>
                  </div>
                )}

                <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-3">
                  <p className="text-yellow-300 text-sm">
                    <strong>{"Important"}</strong>{" "}
                    {"You cannot change your username again for 7 days after changing it."}
                  </p>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={handleUpdateUsername}
                    disabled={isUpdating || !newUsername.trim()}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 px-4 rounded-lg transition-colors duration-200"
                  >
                    {isUpdating ? "Updating..." : "Update"}
                  </button>
                  <button
                    onClick={handleCloseEditModal}
                    disabled={isUpdating}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-800 text-white py-2 px-4 rounded-lg transition-colors duration-200"
                  >
                    {"Cancel"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showFollowModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 border border-white/20 rounded-xl p-6 w-full max-w-md max-h-[80vh] overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white text-xl font-bold">
                  {followListType === "followers" ? "Followers" : "Following"}
                </h3>
                <button
                  onClick={() => setShowFollowModal(false)}
                  className="text-white/60 hover:text-white transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="overflow-y-auto max-h-[60vh]">
                {followListLoading ? (
                  <div className="flex justify-center py-8">
                    <Spinner />
                  </div>
                ) : followList.length > 0 ? (
                  <div className="space-y-3">
                    {followList.map((user: any) => (
                      <div
                        key={user.id}
                        className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                        onClick={() => handleUserProfileClick(user.id)}
                      >
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center overflow-hidden">
                          {user.profile_image_url ? (
                            <img
                              src={user.profile_image_url}
                              alt="Profile"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-white text-sm font-medium">
                              {user.display_name?.charAt(0).toUpperCase() || "U"}
                            </span>
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-medium">{user.display_name || user.user_name}</p>
                          <p className="text-white/60 text-sm">{user.user_name}</p>
                        </div>
                        <div className="text-white/40 text-xs">
                          {new Date(user.followed_at).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-white/60">
                      {followListType === "followers" ? "No followers yet" : "Not following anyone yet"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
