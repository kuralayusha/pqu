import Spinner from "@/components/Spinner";
import { getSongsByLikes, commentReaction, addSong } from "@/lib/api/spotifyService";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Link from "next/link";

export default function GlobalPlaylist({ playlistUrl }: { playlistUrl: string }) {
  const [songs, setSongs] = useState<any[]>([]);
  const [expandedSongs, setExpandedSongs] = useState<Set<string>>(new Set());
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<"mostLiked" | "recentAdded">("recentAdded");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [commentSortType, setCommentSortType] = useState<"default" | "recent" | "mostLiked">("default");
  const [newComments, setNewComments] = useState<{ [key: string]: string }>({});
  const [isAnonymous, setIsAnonymous] = useState<{ [key: string]: boolean }>({});
  const [isSubmittingComment, setIsSubmittingComment] = useState<{
    [key: string]: boolean;
  }>({});
  const [showCommentForm, setShowCommentForm] = useState<Set<string>>(new Set());
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    const checkCommentSortType = () => {
      const savedCommentSortType = localStorage.getItem("comment-sort-type");
      if (savedCommentSortType && ["default", "recent", "mostLiked"].includes(savedCommentSortType)) {
        setCommentSortType(savedCommentSortType as "default" | "recent" | "mostLiked");
      } else {
        setCommentSortType("default");
      }
    };

    checkCommentSortType();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "comment-sort-type") {
        checkCommentSortType();
      }
    };

    window.addEventListener("storage", handleStorageChange);

    const interval = setInterval(checkCommentSortType, 1000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const loadSongs = async (currentOffset: number = 0, append: boolean = false) => {
    try {
      if (!append) {
        setIsLoading(true);
      } else {
        setIsLoadingMore(true);
      }

      let response;
      if (activeTab === "mostLiked") {
        response = await getSongsByLikes(ITEMS_PER_PAGE, currentOffset, "total_likes");
      } else {
        response = await getSongsByLikes(ITEMS_PER_PAGE, currentOffset, "latest_comment");
      }

      const newSongs = response.data || [];

      if (newSongs.length < ITEMS_PER_PAGE) {
        setHasMore(false);
      }

      if (activeTab === "recentAdded") {
        const sortedSongs = newSongs.sort((a: any, b: any) => {
          const aDate = new Date(a.created_at || a.added_date || 0).getTime();
          const bDate = new Date(b.created_at || b.added_date || 0).getTime();
          return bDate - aDate;
        });

        if (append) {
          setSongs((prev) => [...prev, ...sortedSongs]);
        } else {
          setSongs(sortedSongs);
        }
      } else {
        if (append) {
          setSongs((prev) => [...prev, ...newSongs]);
        } else {
          setSongs(newSongs);
        }
      }
    } catch (error) {
      if (!append) {
        setSongs([]);
      }
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    let scrollTimeout: NodeJS.Timeout | null = null;
    let isProcessingScroll = false;
    let lastProcessedOffset = -1;

    const handleScroll = () => {
      if (isProcessingScroll) {
        return;
      }

      const nextOffset = offset + ITEMS_PER_PAGE;
      if (lastProcessedOffset === nextOffset) {
        return;
      }

      const scrollableContainer = document.querySelector(".h-screen-safe.overflow-y-auto") as HTMLElement;

      if (!scrollableContainer) {
        const scrollTop = document.documentElement.scrollTop;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.offsetHeight;
        const scrollThreshold = documentHeight - 100;
        const currentScrollPosition = windowHeight + scrollTop;

        if (currentScrollPosition >= scrollThreshold) {
          if (hasMore && !isLoadingMore && !isLoading) {
            isProcessingScroll = true;
            lastProcessedOffset = nextOffset;
            setOffset(nextOffset);
            loadSongs(nextOffset, true).finally(() => {
              isProcessingScroll = false;
            });
          } else {
          }
        }
        return;
      }

      const scrollTop = scrollableContainer.scrollTop;
      const containerHeight = scrollableContainer.clientHeight;
      const scrollHeight = scrollableContainer.scrollHeight;
      const scrollThreshold = scrollHeight - 100;
      const currentScrollPosition = scrollTop + containerHeight;

      if (currentScrollPosition >= scrollThreshold) {
        if (hasMore && !isLoadingMore && !isLoading) {
          isProcessingScroll = true;
          lastProcessedOffset = nextOffset;
          setOffset(nextOffset);
          loadSongs(nextOffset, true).finally(() => {
            isProcessingScroll = false;
          });
        } else {
        }
      }
    };

    const debouncedHandleScroll = () => {
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }

      scrollTimeout = setTimeout(() => {
        handleScroll();
      }, 150);
    };

    const scrollableContainer = document.querySelector(".h-screen-safe.overflow-y-auto") as HTMLElement;

    if (scrollableContainer) {
      scrollableContainer.addEventListener("scroll", debouncedHandleScroll);
      return () => {
        scrollableContainer.removeEventListener("scroll", debouncedHandleScroll);
        if (scrollTimeout) {
          clearTimeout(scrollTimeout);
        }

        isProcessingScroll = false;
        lastProcessedOffset = -1;
      };
    } else {
      window.addEventListener("scroll", debouncedHandleScroll);
      return () => {
        window.removeEventListener("scroll", debouncedHandleScroll);
        if (scrollTimeout) {
          clearTimeout(scrollTimeout);
        }

        isProcessingScroll = false;
        lastProcessedOffset = -1;
      };
    }
  }, [hasMore, isLoadingMore, isLoading, offset, activeTab]);

  useEffect(() => {
    setOffset(0);
    setHasMore(true);
    setSongs([]);
    loadSongs(0, false);
  }, [activeTab]);

  const getTotalLikes = (comments: any[]) => {
    return comments?.reduce((total, comment) => total + (comment.likes || 0), 0) || 0;
  };

  const getTotalDislikes = (comments: any[]) => {
    return comments?.reduce((total, comment) => total + (comment.dislikes || 0), 0) || 0;
  };

  const getLatestComment = (comments: any[]) => {
    if (!comments || comments.length === 0) return null;
    return comments
      .filter((comment) => comment.comment && comment.comment.trim() !== "")
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];
  };

  const getValidComments = (comments: any[]) => {
    if (!comments || comments.length === 0) return [];

    const filteredComments = comments.filter((comment) => comment.comment && comment.comment.trim() !== "");

    const sortType = commentSortType;

    switch (sortType) {
      case "mostLiked":
        return filteredComments.sort((a, b) => {
          const aLikes = (a.likes || 0) - (a.dislikes || 0);
          const bLikes = (b.likes || 0) - (b.dislikes || 0);
          return bLikes - aLikes;
        });

      case "recent":
        return filteredComments.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        );

      case "default":
      default:
        return filteredComments.sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        );
    }
  };

  const toggleSongComments = (songId: string) => {
    const newExpandedSongs = new Set(expandedSongs);
    if (newExpandedSongs.has(songId)) {
      newExpandedSongs.delete(songId);
    } else {
      newExpandedSongs.add(songId);
    }
    setExpandedSongs(newExpandedSongs);
  };

  const toggleCommentExpanded = (commentId: string) => {
    const newExpandedComments = new Set(expandedComments);
    if (newExpandedComments.has(commentId)) {
      newExpandedComments.delete(commentId);
    } else {
      newExpandedComments.add(commentId);
    }
    setExpandedComments(newExpandedComments);
  };

  const handleCommentReaction = async (commentId: string, reactionType: "like" | "dislike") => {
    let oldCommentState: any = null;

    setSongs((prevSongs) =>
      prevSongs.map((song) => ({
        ...song,
        comments: song.comments.map((comment: any) => {
          if (comment.uniq_id === commentId) {
            oldCommentState = { ...comment };

            let newLikes = comment.likes || 0;
            let newDislikes = comment.dislikes || 0;
            let newUserReaction = comment.user_reaction;

            if (comment.user_reaction === reactionType) {
              newUserReaction = null;
              if (reactionType === "like") {
                newLikes = Math.max(0, newLikes - 1);
              } else {
                newDislikes = Math.max(0, newDislikes - 1);
              }
            } else if (comment.user_reaction && comment.user_reaction !== reactionType) {
              newUserReaction = reactionType;
              if (comment.user_reaction === "like") {
                newLikes = Math.max(0, newLikes - 1);
                newDislikes = newDislikes + 1;
              } else {
                newDislikes = Math.max(0, newDislikes - 1);
                newLikes = newLikes + 1;
              }
            } else {
              newUserReaction = reactionType;
              if (reactionType === "like") {
                newLikes = newLikes + 1;
              } else {
                newDislikes = newDislikes + 1;
              }
            }

            return {
              ...comment,
              likes: newLikes,
              dislikes: newDislikes,
              user_reaction: newUserReaction,
            };
          }
          return comment;
        }),
      })),
    );

    try {
      const result = await commentReaction(commentId, reactionType);

      setSongs((prevSongs) =>
        prevSongs.map((song) => ({
          ...song,
          comments: song.comments.map((comment: any) => {
            if (comment.uniq_id === commentId) {
              const backendLikes = result.updated_comment?.likes;
              const backendDislikes = result.updated_comment?.dislikes;
              const backendReaction = result.current_reaction;

              return {
                ...comment,
                likes: typeof backendLikes === "number" ? backendLikes : comment.likes,
                dislikes: typeof backendDislikes === "number" ? backendDislikes : comment.dislikes,
                user_reaction: backendReaction !== undefined ? backendReaction : comment.user_reaction,
              };
            }
            return comment;
          }),
        })),
      );
    } catch (error) {
      console.error("Comment reaction error:", error);

      if (oldCommentState) {
        setSongs((prevSongs) =>
          prevSongs.map((song) => ({
            ...song,
            comments: song.comments.map((comment: any) => {
              if (comment.uniq_id === commentId) {
                return oldCommentState;
              }
              return comment;
            }),
          })),
        );
      }

      const message =
        error &&
        typeof error === "object" &&
        "error" in error &&
        typeof (error as { error: unknown }).error === "string"
          ? (error as { error: string }).error
          : error instanceof Error
            ? error.message
            : null;
      toast.error(message || "Something went wrong");
    }
  };

  const toggleCommentForm = (songId: string) => {
    const newShowCommentForm = new Set(showCommentForm);
    if (newShowCommentForm.has(songId)) {
      newShowCommentForm.delete(songId);
    } else {
      newShowCommentForm.add(songId);
    }
    setShowCommentForm(newShowCommentForm);
  };

  const handleAddComment = async (songId: string) => {
    const comment = newComments[songId]?.trim();
    if (!comment) {
      toast.error("Please enter a comment");
      return;
    }

    setIsSubmittingComment((prev) => ({ ...prev, [songId]: true }));

    try {
      await addSong(songId, comment, isAnonymous[songId] || false);

      setNewComments((prev) => ({ ...prev, [songId]: "" }));
      setIsAnonymous((prev) => ({ ...prev, [songId]: false }));

      const newShowCommentForm = new Set(showCommentForm);
      newShowCommentForm.delete(songId);
      setShowCommentForm(newShowCommentForm);

      toast.success("Comment added successfully!");

      setOffset(0);
      setHasMore(true);
      setSongs([]);
      loadSongs(0, false);
    } catch (error) {
      console.error("Error adding comment:", error);
      toast.error("Something went wrong");
    } finally {
      setIsSubmittingComment((prev) => ({ ...prev, [songId]: false }));
    }
  };

  return (
    <>
      <div className="animate-in fade-in-0 slide-in-from-bottom-2 duration-300 mb-8">
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10">
          <div className="flex items-center justify-between">
            <img
              src="/pqu_playlist.png"
              alt="PQU Logo"
              width={100}
              height={100}
              className="mb-4 rounded mr-4"
            />
            <p className="text-white/70 text-sm mb-4">Discover songs shared by music lovers worldwide.</p>
          </div>
          <a
            href={playlistUrl}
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

      <div className="animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
        <div className="rounded-2xl border border-white/10 p-0 border-none bg-transparent">
          <div>
            <div
              className="sticky z-10 flex space-x-1 mb-4 bg-white/5 backdrop-blur-md p-1 rounded-xl border border-white/10 shadow-lg"
              style={{
                top: "5.5rem",
              }}
            >
              <button
                onClick={() => setActiveTab("recentAdded")}
                className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === "recentAdded"
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-white/60 hover:text-white/80 hover:bg-white/5"
                }`}
              >
                <span className="flex items-center justify-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>Recently Added</span>
                </span>
              </button>
              <button
                onClick={() => setActiveTab("mostLiked")}
                className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === "mostLiked"
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-white/60 hover:text-white/80 hover:bg-white/5"
                }`}
              >
                <span className="flex items-center justify-center space-x-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                  <span>Most Liked</span>
                </span>
              </button>
            </div>

            {isLoading && (
              <div className="flex justify-center items-center h-full">
                <Spinner />
              </div>
            )}

            {!isLoading && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-4">
                  {songs.map((song, index) => {
                    const totalLikes = getTotalLikes(song.comments);
                    const totalDislikes = getTotalDislikes(song.comments);
                    const validComments = getValidComments(song.comments);
                    const totalComments = song.comments?.length || 0;
                    const songKey = song.song_id || song.song_name + index;
                    const isExpanded = expandedSongs.has(songKey);
                    const commentsToShow = isExpanded ? validComments : validComments.slice(0, 3);

                    return (
                      <div
                        key={song.song_id || song.song_name + index}
                        className="group bg-white/5  rounded-2xl p-5 border border-white/10 hover:border-white/20 transition-all duration-300 "
                      >
                        <div className="flex items-start space-x-4 mb-4">
                          <div className="relative flex-shrink-0">
                            <a
                              href={`https://open.spotify.com/track/${song.song_id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="relative focus:outline-none focus:ring-2 focus:ring-green-500/50 rounded cursor-pointer touch-manipulation select-none active:scale-95 inline-block"
                              title="Open in Spotify"
                              style={{ touchAction: "manipulation" }}
                            >
                              <img
                                src={song.img_url || "/spotify-icon.png"}
                                alt={song.song_name}
                                className="w-16 h-16 rounded object-cover shadow-lg"
                                onError={(e) => {
                                  e.currentTarget.src = "/spotify-icon.png";
                                }}
                              />
                              <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-1 pointer-events-none">
                                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.84-.179-.959-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.361 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z" />
                                </svg>
                              </div>
                            </a>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-white text-lg font-semibold mb-1 truncate">
                              {song.song_name}
                            </h4>
                            <p className="text-white/60 text-sm truncate">
                              {song.artist || "Unknown Artist"}
                            </p>
                            {song.time && (
                              <div className="flex items-center mt-1">
                                <svg
                                  className="w-3 h-3 text-white/50 mr-1"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                                <span className="text-white/50 text-xs">{song.time}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {validComments.length > 0 && (
                          <>
                            <div className="space-y-3">
                              {commentsToShow.map((comment, commentIndex) => (
                                <div
                                  key={comment.uniq_id || commentIndex}
                                  className="bg-white/5 rounded-lg p-3 border-l-2 border-blue-400/50"
                                >
                                  <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center space-x-2">
                                      <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                                        <span className="text-white text-xs font-medium">
                                          {(comment.user_name || "Anonim").charAt(0).toUpperCase()}
                                        </span>
                                      </div>
                                      <span className="text-white/80 text-sm font-medium">
                                        {comment.user_name ? (
                                          <button
                                            onClick={() => {
                                              if (comment.user_id !== "") {
                                                window.dispatchEvent(
                                                  new CustomEvent("open-profile-panel", {
                                                    detail: {
                                                      userId: comment.user_id,
                                                    },
                                                  }),
                                                );
                                              }
                                            }}
                                            className="hover:underline hover:text-blue-400 transition-colors"
                                          >
                                            {comment.user_name}
                                            {comment.user_streak && (
                                              <>
                                                <span className="text-white/40 mx-1">|</span>
                                                <span className="text-orange-400 font-medium">
                                                  {comment.user_streak.current_streak}
                                                </span>
                                                <span className="text-orange-400">🔥</span>
                                              </>
                                            )}
                                          </button>
                                        ) : (
                                          "Anonymous User"
                                        )}
                                      </span>
                                    </div>
                                    <div className="text-white/40 text-xs">
                                      {new Date(comment.created_at).toLocaleDateString("en-US", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}
                                    </div>
                                  </div>
                                  <div className="text-white/70 text-sm leading-relaxed">
                                    {comment.comment && comment.comment.length > 50 ? (
                                      <>
                                        {expandedComments.has(comment.uniq_id)
                                          ? comment.comment
                                          : `${comment.comment.substring(0, 50)}...`}
                                        <button
                                          onClick={() => toggleCommentExpanded(comment.uniq_id)}
                                          className="ml-2 text-blue-400 hover:text-blue-300 text-xs font-medium transition-colors underline"
                                        >
                                          {expandedComments.has(comment.uniq_id) ? "show less" : "read more"}
                                        </button>
                                      </>
                                    ) : (
                                      comment.comment
                                    )}
                                  </div>

                                  <div className="flex items-center justify-between mt-3">
                                    <div className="flex items-center space-x-3">
                                      {comment.can_react !== false && (
                                        <button
                                          onClick={() => handleCommentReaction(comment.uniq_id, "like")}
                                          className={`flex items-center space-x-1 px-2 py-1 rounded-md transition-all duration-200 ${
                                            comment.user_reaction === "like"
                                              ? "bg-green-500/30 text-green-400 hover:bg-green-500/40"
                                              : "bg-white/5 text-white/50 hover:bg-green-500/20 hover:text-green-400"
                                          }`}
                                        >
                                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M7.493 18.75c-.425 0-.82-.236-.975-.632A7.48 7.48 0 016 15.375c0-1.75.599-3.358 1.602-4.634.151-.192.373-.309.6-.397.473-.183.89-.514 1.212-.924a9.042 9.042 0 012.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 00.322-1.672V3a.75.75 0 01.75-.75A2.25 2.25 0 0116.5 4.5c0 1.152-.26 2.243-.723 3.218-.266.558-.107 1.282.725 1.282h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 01-2.649 7.521c-.388.482-.987.729-1.605.729H14.23c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 00-1.423-.23h-.777zM2.331 10.977a11.969 11.969 0 00-.831 4.398 12 12 0 00.52 3.507c.26.85 1.084 1.368 1.973 1.368H4.9c.445 0 .72-.498.523-.898a8.963 8.963 0 01-.924-3.977c0-1.708.476-3.305 1.302-4.666.245-.403-.028-.959-.5-.959H4.25c-.832 0-1.612.453-1.918 1.227z" />
                                          </svg>
                                          <span className="text-xs font-medium">{comment.likes || 0}</span>
                                        </button>
                                      )}

                                      {comment.can_react !== false && (
                                        <button
                                          onClick={() => handleCommentReaction(comment.uniq_id, "dislike")}
                                          className={`flex items-center space-x-1 px-2 py-1 rounded-md transition-all duration-200 ${
                                            comment.user_reaction === "dislike"
                                              ? "bg-red-500/30 text-red-400 hover:bg-red-500/40"
                                              : "bg-white/5 text-white/50 hover:bg-red-500/20 hover:text-red-400"
                                          }`}
                                        >
                                          <svg
                                            className="w-3 h-3 transform rotate-180"
                                            fill="currentColor"
                                            viewBox="0 0 24 24"
                                          >
                                            <path d="M7.493 18.75c-.425 0-.82-.236-.975-.632A7.48 7.48 0 016 15.375c0-1.75.599-3.358 1.602-4.634.151-.192.373-.309.6-.397.473-.183.89-.514 1.212-.924a9.042 9.042 0 012.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 00.322-1.672V3a.75.75 0 01.75-.75A2.25 2.25 0 0116.5 4.5c0 1.152-.26 2.243-.723 3.218-.266.558-.107 1.282.725 1.282h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 01-2.649 7.521c-.388.482-.987.729-1.605.729H14.23c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 00-1.423-.23h-.777zM2.331 10.977a11.969 11.969 0 00-.831 4.398 12 12 0 00.52 3.507c.26.85 1.084 1.368 1.973 1.368H4.9c.445 0 .72-.498.523-.898a8.963 8.963 0 01-.924-3.977c0-1.708.476-3.305 1.302-4.666.245-.403-.028-.959-.5-.959H4.25c-.832 0-1.612.453-1.918 1.227z" />
                                          </svg>
                                          <span className="text-xs font-medium">{comment.dislikes || 0}</span>
                                        </button>
                                      )}

                                      {comment.can_react === false && (
                                        <div className="flex items-center space-x-3">
                                          <div className="flex items-center space-x-1 bg-white/5 rounded-md px-2 py-1">
                                            <svg
                                              className="w-3 h-3 text-green-400"
                                              fill="currentColor"
                                              viewBox="0 0 24 24"
                                            >
                                              <path d="M7.493 18.75c-.425 0-.82-.236-.975-.632A7.48 7.48 0 016 15.375c0-1.75.599-3.358 1.602-4.634.151-.192.373-.309.6-.397.473-.183.89-.514 1.212-.924a9.042 9.042 0 012.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 00.322-1.672V3a.75.75 0 01.75-.75A2.25 2.25 0 0116.5 4.5c0 1.152-.26 2.243-.723 3.218-.266.558-.107 1.282.725 1.282h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 01-2.649 7.521c-.388.482-.987.729-1.605.729H14.23c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 00-1.423-.23h-.777zM2.331 10.977a11.969 11.969 0 00-.831 4.398 12 12 0 00.52 3.507c.26.85 1.084 1.368 1.973 1.368H4.9c.445 0 .72-.498.523-.898a8.963 8.963 0 01-.924-3.977c0-1.708.476-3.305 1.302-4.666.245-.403-.028-.959-.5-.959H4.25c-.832 0-1.612.453-1.918 1.227z" />
                                            </svg>
                                            <span className="text-green-400 text-xs font-medium">
                                              {comment.likes || 0}
                                            </span>
                                          </div>
                                          <div className="flex items-center space-x-1 bg-white/5 rounded-md px-2 py-1">
                                            <svg
                                              className="w-3 h-3 text-red-400 transform rotate-180"
                                              fill="currentColor"
                                              viewBox="0 0 24 24"
                                            >
                                              <path d="M7.493 18.75c-.425 0-.82-.236-.975-.632A7.48 7.48 0 016 15.375c0-1.75.599-3.358 1.602-4.634.151-.192.373-.309.6-.397.473-.183.89-.514 1.212-.924a9.042 9.042 0 012.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 00.322-1.672V3a.75.75 0 01.75-.75A2.25 2.25 0 0116.5 4.5c0 1.152-.26 2.243-.723 3.218-.266.558-.107 1.282.725 1.282h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 01-2.649 7.521c-.388.482-.987.729-1.605.729H14.23c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 00-1.423-.23h-.777zM2.331 10.977a11.969 11.969 0 00-.831 4.398 12 12 0 00.52 3.507c.26.85 1.084 1.368 1.973 1.368H4.9c.445 0 .72-.498.523-.898a8.963 8.963 0 01-.924-3.977c0-1.708.476-3.305 1.302-4.666.245-.403-.028-.959-.5-.959H4.25c-.832 0-1.612.453-1.918 1.227z" />
                                            </svg>
                                            <span className="text-red-400 text-xs font-medium">
                                              {comment.dislikes || 0}
                                            </span>
                                          </div>
                                          <span className="text-white/40 text-xs italic">Your comment</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>

                            {validComments.length > 3 && (
                              <button
                                onClick={() => toggleSongComments(songKey)}
                                className="mt-3 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors flex items-center space-x-1"
                              >
                                <span>
                                  {isExpanded ? "Show less" : `${validComments.length - 3} more comments`}
                                </span>
                                <svg
                                  className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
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

                        <div className="mt-4 pt-4 border-t border-white/10">
                          <button
                            onClick={() => toggleCommentForm(song.song_id)}
                            className="flex items-center space-x-2 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 4v16m8-8H4"
                              />
                            </svg>
                            <span>{showCommentForm.has(song.song_id) ? "Cancel" : "Add Comment"}</span>
                          </button>

                          {showCommentForm.has(song.song_id) && (
                            <div className="mt-3 bg-white/5 rounded-lg p-4 border border-white/10">
                              <textarea
                                value={newComments[song.song_id] || ""}
                                onChange={(e) =>
                                  setNewComments((prev) => ({
                                    ...prev,
                                    [song.song_id]: e.target.value,
                                  }))
                                }
                                placeholder="Enter your comment here..."
                                className="w-full bg-white/5 text-white placeholder-white/50 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent resize-none"
                                rows={3}
                                maxLength={500}
                              />

                              <div className="flex items-center justify-between mt-3">
                                <label className="flex items-center space-x-2 text-sm text-white/70">
                                  <input
                                    type="checkbox"
                                    checked={isAnonymous[song.song_id] || false}
                                    onChange={(e) =>
                                      setIsAnonymous((prev) => ({
                                        ...prev,
                                        [song.song_id]: e.target.checked,
                                      }))
                                    }
                                    className="w-4 h-4 text-blue-500 bg-white/5 border-white/30 rounded focus:ring-blue-500/50"
                                  />
                                  <span>Post anonymously</span>
                                </label>

                                <div className="flex items-center space-x-2">
                                  <span className="text-xs text-white/50">
                                    {(newComments[song.song_id] || "").length}
                                    /500
                                  </span>
                                  <button
                                    onClick={() => handleAddComment(song.song_id)}
                                    disabled={
                                      isSubmittingComment[song.song_id] || !newComments[song.song_id]?.trim()
                                    }
                                    className="flex items-center space-x-1 px-3 py-1 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/50 disabled:cursor-not-allowed text-white text-sm rounded-lg transition-colors"
                                  >
                                    {isSubmittingComment[song.song_id] ? (
                                      <>
                                        <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Posting...</span>
                                      </>
                                    ) : (
                                      <>
                                        <svg
                                          className="w-3 h-3"
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                                          />
                                        </svg>
                                        <span>Post Comment</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {isLoadingMore && (
              <div className="flex justify-center items-center py-8">
                <div className="flex items-center space-x-2">
                  <Spinner />
                  <span className="text-white/60 text-sm">Loading more songs...</span>
                </div>
              </div>
            )}

            {!hasMore && songs.length > 0 && !isLoading && (
              <div className="flex justify-center items-center py-8">
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-3 bg-white/5 rounded-full flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-white/40"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <p className="text-white/60 text-sm">All songs loaded</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
