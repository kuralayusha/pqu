"use client";

import Spinner from "@/components/Spinner";
import { addSong, getSongInfo, searchTracks, resolveShortSpotifyLink } from "@/lib/api/spotifyService";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { createPortal } from "react-dom";

export default function AddSong() {
  const [step, setStep] = useState(0);
  const [spotifyUrl, setSpotifyUrl] = useState("");
  const [comment, setComment] = useState("");
  const [isUrlValid, setIsUrlValid] = useState(false);
  const [isAnonim, setIsAnonim] = useState(false);
  const [isCommentValid, setIsCommentValid] = useState(false);
  const [resolvedTrackId, setResolvedTrackId] = useState<string | null>(null);

  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);
  const [mounted, setMounted] = useState(false);

  const [songStatus, setSongStatus] = useState<number>(0);

  useEffect(() => {
    setMounted(true);

    if (spotifyUrl.length > 0) {
      onUrlChange(spotifyUrl);
    }

    if (comment.length > 0) {
      setIsCommentValid(validateComment(comment));
    }

    const savedAnonymousSetting = localStorage.getItem("default-anonymous");
    if (savedAnonymousSetting === "true") {
      setIsAnonim(true);
    }

    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }

      const timeout = setTimeout(() => {
        handleSearch(searchQuery);
      }, 400);

      setSearchTimeout(timeout);
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }

    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchQuery]);

  const handleSearch = async (query: string) => {
    if (query.length < 3) return;

    setIsSearching(true);
    try {
      const result = await searchTracks(query, 10);
      setSearchResults(result.data || []);
    } catch (error) {
      console.error("Search error:", error);
      toast.error("Search failed");
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSongSelect = (selectedSong: any) => {
    const spotifyUrl = `https://open.spotify.com/track/${selectedSong.id}`;

    setSpotifyUrl(spotifyUrl);

    setIsSearchModalOpen(false);
    setSearchQuery("");
    setSearchResults([]);

    onUrlChange(spotifyUrl);
  };

  const handleAddSong = () => {
    if (validateSpotifyUrl(spotifyUrl)) {
      setStep(1);
      addSong(spotifyUrl, comment, isAnonim)
        .then((res) => {
          toast.success("Song successfully added");
          setStep(0);
          setSpotifyUrl("");
          setComment("");
          setSongStatus(0);
          setIsUrlValid(false);
          setIsCommentValid(false);

          const savedAnonymousSetting = localStorage.getItem("default-anonymous");
          setIsAnonim(savedAnonymousSetting === "true");
        })
        .catch((err) => {
          toast.error("Something went wrong");
          setStep(0);
          setSpotifyUrl("");
          setComment("");
          setSongStatus(0);
          setIsUrlValid(false);
          setIsCommentValid(false);

          const savedAnonymousSetting = localStorage.getItem("default-anonymous");
          setIsAnonim(savedAnonymousSetting === "true");
        });
    } else {
      toast.error("Invalid Spotify URL");
      return;
    }
  };

  const onUrlChange = (url: string) => {
    if (url.length > 0) {
      setSongStatus(1);
    } else {
      setSongStatus(0);
      setResolvedTrackId(null);
    }

    const trackIdMatch = url.match(/track\/([a-zA-Z0-9]+)/);
    if (trackIdMatch) {
      const trackId = trackIdMatch[1];
      setResolvedTrackId(trackId);
      getSongInfo(trackId)
        .then((res) => {
          if (res) {
            setSongStatus(2);
            setIsUrlValid(true);
          } else {
            setSongStatus(3);
            setIsUrlValid(false);
          }
        })
        .catch((err) => {
          setSongStatus(3);
          setIsUrlValid(false);
        });
    } else if (/^https?:\/\/spotify\.link\/[a-zA-Z0-9]+(\?.*)?$/.test(url)) {
      resolveShortSpotifyLink(url)
        .then((result: any) => {
          const trackId = result?.id;
          if (!trackId) throw new Error("Track id not found");
          setResolvedTrackId(trackId);
          return getSongInfo(trackId);
        })
        .then((res) => {
          if (res) {
            setSongStatus(2);
            setIsUrlValid(true);
          } else {
            setSongStatus(3);
            setIsUrlValid(false);
          }
        })
        .catch(() => {
          setSongStatus(3);
          setIsUrlValid(false);
          setResolvedTrackId(null);
        });
    } else {
      setSongStatus(3);
      setResolvedTrackId(null);
    }
  };

  const getSpotifyEmbedUrl = (url: string) => {
    if (resolvedTrackId) {
      return `https://open.spotify.com/embed/track/${resolvedTrackId}?utm_source=generator&theme=0`;
    }

    const trackIdMatch = url.match(/track\/([a-zA-Z0-9]+)/);
    if (trackIdMatch) {
      const trackId = trackIdMatch[1];
      return `https://open.spotify.com/embed/track/${trackId}?utm_source=generator&theme=0`;
    }
    return null;
  };

  function validateSpotifyUrl(url: string) {
    const regex1 = /^https?:\/\/open\.spotify\.com\/track\/[a-zA-Z0-9]+(\?.*)?$/;

    const regex2 = /^https?:\/\/open\.spotify\.com\/intl-[a-z]{2}\/track\/[a-zA-Z0-9]+(\?.*)?$/;

    const regex3 = /^https?:\/\/spotify\.link\/[a-zA-Z0-9]+(\?.*)?$/;

    return regex1.test(url) || regex2.test(url) || regex3.test(url);
  }

  function validateComment(text: string) {
    if (text.trim().length === 0) {
      return false;
    }

    const withoutEmojisAndSpecials = text.replace(/[^\p{L}\p{M}\p{N}\s\.,\-_!?;:()'"]/gu, "");

    const onlyLettersAndNumbers = withoutEmojisAndSpecials.replace(/[^\p{L}\p{N}]/gu, "");

    if (onlyLettersAndNumbers.length === 0) {
      return false;
    }

    return onlyLettersAndNumbers.length >= 2;
  }

  return (
    <div className="animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
      <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
        <h2 className="text-white text-xl font-semibold mb-4 flex items-center">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
            />
          </svg>
          Add Song
        </h2>
        {step === 1 && (
          <div className="flex justify-center items-center h-full">
            <Spinner />
          </div>
        )}

        {step === 0 && (
          <>
            <p className="text-white/70 text-sm mb-3">
              Share your emotions through songs and connect with a community that listens beyond the lyrics.
            </p>
            <div className="space-y-4">
              <div className="space-y-3">
                <button
                  onClick={() => setIsSearchModalOpen(true)}
                  className="w-full px-4 py-3 bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] text-white rounded-xl border border-white/20
                           hover:from-[#2563EB] hover:to-[#1D4ED8] transition-all duration-200 flex items-center justify-center gap-2
                           font-medium shadow-lg"
                  title="Open song search modal"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  <span>Search Song</span>
                </button>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-white/20"></div>
                  <span className="text-white/50 text-sm font-medium">OR</span>
                  <div className="flex-1 h-px bg-white/20"></div>
                </div>

                <input
                  type="text"
                  placeholder="Paste Spotify song URL here"
                  value={spotifyUrl}
                  className="w-full px-4 py-3 bg-white/10 text-white rounded-xl
                           border border-white/20 focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20
                           focus:outline-none transition-all duration-200
                           placeholder:text-white/50"
                  onChange={(e) => {
                    setSpotifyUrl(e.target.value);
                    onUrlChange(e.target.value);
                  }}
                />
              </div>

              {songStatus === 1 && (
                <div className="flex justify-center items-center h-full">
                  <Spinner />
                </div>
              )}
              {songStatus === 2 && (
                <div className="rounded-xl overflow-hidden" style={{ margin: 0, padding: 0 }}>
                  <iframe
                    src={getSpotifyEmbedUrl(spotifyUrl) || ""}
                    width="100%"
                    height="100"
                    frameBorder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    style={{
                      margin: "0 !important",
                      padding: "0 !important",
                      display: "block",
                      border: "none",
                    }}
                    className="w-full"
                  />
                </div>
              )}

              {songStatus === 3 && (
                <p className="text-white/50 text-sm" style={{ color: "#FF0000" }}>
                  Song URL is invalid or song not found
                </p>
              )}
              <textarea
                placeholder="Write a comment about the song"
                value={comment}
                className="w-full px-4 py-3 bg-white/10 text-white rounded-xl
                 border border-white/20 focus:border-[#3B82F6]
                 focus:outline-none transition-all duration-200
                 placeholder:text-white/50 mb-0 resize-none"
                rows={3}
                maxLength={256}
                onChange={(e) => {
                  const newComment = e.target.value;
                  setComment(newComment);
                  setIsCommentValid(validateComment(newComment));
                }}
              />
              <span className="text-white/50 text-sm">{comment.length}/256</span>

              <div className="flex items-center gap-2 mt-3">
                <input
                  type="checkbox"
                  name="isAnonim"
                  id="isAnonim"
                  className="w-4 h-4 cursor-pointer"
                  checked={isAnonim}
                  onChange={(e) => setIsAnonim(e.target.checked)}
                />
                <label htmlFor="isAnonim" className="text-white/50 text-sm cursor-pointer user-select-none">
                  Add anonymously (username will not be visible)
                </label>
              </div>

              <button
                className={`w-full mt-3 py-3 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white font-medium rounded-xl
                  transition-all duration-300 ease-in-out transform hover:scale-[1.02] active:scale-[0.98]
                  ${
                    spotifyUrl.length > 0 &&
                    isCommentValid &&
                    songStatus !== 1 &&
                    songStatus !== 3 &&
                    isUrlValid
                      ? "hover:from-[#3B82F6] hover:to-[#2563EB] opacity-100"
                      : "opacity-50 cursor-not-allowed"
                  }`}
                onClick={() => {
                  handleAddSong();
                }}
                disabled={
                  spotifyUrl.length < 1 ||
                  !isCommentValid ||
                  songStatus === 1 ||
                  songStatus === 3 ||
                  !isUrlValid
                }
              >
                Add Song
              </button>
            </div>
          </>
        )}
      </div>

      {mounted &&
        isSearchModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm overflow-hidden"
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 2147483647,
              margin: 0,
              padding: 0,
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                e.stopPropagation();
                setIsSearchModalOpen(false);
                setSearchQuery("");
                setSearchResults([]);
              }
            }}
          >
            <div
              className="flex justify-center items-start h-full w-full"
              style={{
                paddingTop: "4rem",
                paddingLeft: "1rem",
                paddingRight: "1rem",
                paddingBottom: "1rem",
                boxSizing: "border-box",
              }}
            >
              <div
                className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl
                         flex flex-col relative"
                style={{
                  width: "100%",
                  maxWidth: "42rem",
                  minHeight: "300px",
                  maxHeight: "calc(100vh - 4rem)",
                  position: "relative",
                  margin: "0 auto",
                }}
                onClick={(e) => {
                  e.stopPropagation();
                }}
              >
                <div className="flex-shrink-0 p-4 sm:p-6 border-b border-white/10">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white text-lg font-semibold">Search Song</h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsSearchModalOpen(false);
                        setSearchQuery("");
                        setSearchResults([]);
                      }}
                      className="text-white/50 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/10 flex-shrink-0"
                      aria-label="Close"
                      type="button"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Enter song or artist name..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full px-4 py-3 bg-white/10 text-white rounded-xl
                             border border-white/20 focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20
                             focus:outline-none transition-all duration-200
                             placeholder:text-white/50 text-base sm:text-lg
                             touch-manipulation"
                      autoFocus
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck="false"
                      inputMode="text"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto min-h-0">
                  <div className="p-4 sm:p-6">
                    {searchQuery.length < 2 && (
                      <div className="flex items-center justify-center h-32">
                        <p className="text-white/50 text-center text-base">Enter at least 3 characters</p>
                      </div>
                    )}

                    {searchQuery.length >= 2 && isSearching && (
                      <div className="flex items-center justify-center h-32">
                        <div className="flex flex-col items-center gap-3">
                          <Spinner />
                          <p className="text-white/50 text-center text-base">Searching...</p>
                        </div>
                      </div>
                    )}

                    {searchQuery.length >= 2 && !isSearching && searchResults.length === 0 && (
                      <div className="flex items-center justify-center h-32">
                        <p className="text-white/50 text-center text-base">No results found</p>
                      </div>
                    )}

                    {searchResults.length > 0 && (
                      <div className="space-y-3">
                        {searchResults.map((song, index) => (
                          <div
                            key={song.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSongSelect(song);
                            }}
                            className="flex items-center gap-3 sm:gap-4 p-3 bg-white/5 rounded-xl
                                   hover:bg-white/10 active:bg-white/15 transition-all duration-200 cursor-pointer
                                   border border-white/10 hover:border-white/20
                                   touch-manipulation select-none"
                            style={{ userSelect: "none" }}
                          >
                            {song.image && (
                              <div className="flex-shrink-0">
                                <img
                                  src={song.image}
                                  alt={song.name}
                                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg object-cover"
                                  loading="lazy"
                                  draggable="false"
                                />
                              </div>
                            )}

                            <div className="flex-1 min-w-0">
                              <h4 className="text-white font-medium truncate text-sm sm:text-base leading-tight">
                                {song.name}
                              </h4>
                              <p className="text-white/70 text-xs sm:text-sm truncate mt-0.5">
                                {song.artists}
                              </p>
                              <p className="text-white/50 text-xs truncate mt-0.5">{song.album}</p>
                            </div>

                            <div className="flex-shrink-0 text-white/50 text-xs sm:text-sm font-mono">
                              {Math.floor(song.duration_ms / 60000)}:
                              {Math.floor((song.duration_ms % 60000) / 1000)
                                .toString()
                                .padStart(2, "0")}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
