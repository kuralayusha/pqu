import ApiClient from "./apiClient";
import { getValidAccessToken } from "../auth";

const addSong = async (songId: string, comment: string, isAnonim: boolean) => {
  const token = await getValidAccessToken();
  if (!token) {
    throw new Error("No valid access token");
  }

  const result = await ApiClient.authorizedRequest("/spotify/add-song", token, {
    method: "POST",
    body: JSON.stringify({ songId, comment, isAnonim }),
  });

  if (!result.success) {
    throw new Error(result.error || "Add song failed");
  }

  return result.data;
};

const getSongInfo = async (songId: string) => {
  const token = await getValidAccessToken();
  if (!token) {
    throw new Error("No valid access token");
  }

  const result = await ApiClient.authorizedRequest(`/spotify/get-song-info?songId=${songId}`, token);

  if (!result.success) {
    throw new Error(result.error || "Get song info failed");
  }

  return result.data;
};

const resolveShortSpotifyLink = async (shortUrl: string) => {
  const token = await getValidAccessToken();
  if (!token) {
    throw new Error("No valid access token");
  }

  const result = await ApiClient.authorizedRequest(
    `/spotify/resolve-short?url=${encodeURIComponent(shortUrl)}`,
    token,
  );

  if (!result.success) {
    throw new Error(result.error || "Resolve short link failed");
  }

  return result.data;
};

const getSongsByLikes = async (limit: number, skip: number, sortBy: string) => {
  const token = await getValidAccessToken();
  if (!token) {
    throw new Error("No valid access token");
  }

  const result = await ApiClient.authorizedRequest("/spotify/get-songs-grouped", token, {
    method: "POST",
    body: JSON.stringify({
      limit,
      skip,
      sortBy: sortBy,
      sortOrder: "desc",
    }),
  });

  if (!result.success) {
    throw new Error(result.error || "Get songs by likes failed");
  }

  return result.data;
};

const commentReaction = async (commentId: string, reactionType: "like" | "dislike") => {
  const token = await getValidAccessToken();
  if (!token) {
    throw new Error("No valid access token");
  }

  const result = await ApiClient.authorizedRequest("/spotify/comment-reaction", token, {
    method: "POST",
    body: JSON.stringify({ commentId, reactionType }),
  });

  if (!result.success) {
    throw new Error(result.error || "Comment reaction failed");
  }

  return result.data;
};

const getUserCommentReactions = async (commentIds: string[]) => {
  const token = await getValidAccessToken();
  if (!token) {
    throw new Error("No valid access token");
  }

  const result = await ApiClient.authorizedRequest("/spotify/get-user-comment-reactions", token, {
    method: "POST",
    body: JSON.stringify({ commentIds }),
  });

  if (!result.success) {
    throw new Error(result.error || "Get user comment reactions failed");
  }

  return result.data;
};

const searchTracks = async (query: string, limit: number = 5) => {
  const token = await getValidAccessToken();
  if (!token) {
    throw new Error("No valid access token");
  }

  const result = await ApiClient.authorizedRequest(
    `/spotify/search-tracks?q=${encodeURIComponent(query)}&limit=${limit}`,
    token,
  );

  if (!result.success) {
    throw new Error(result.error || "Search tracks failed");
  }

  return result.data;
};

export {
  addSong,
  getSongInfo,
  getSongsByLikes,
  commentReaction,
  getUserCommentReactions,
  searchTracks,
  resolveShortSpotifyLink,
};
