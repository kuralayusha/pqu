import ApiClient from "./apiClient";
import { getValidAccessToken } from "@/lib/auth";

export interface ProfileData {
  success: boolean;
  isOwnProfile: boolean;
  profileData: {
    id: string;
    display_name?: string;
    email?: string;
    created_at?: string;
    profile_image_url?: string;
    is_collaborative?: boolean;
    last_name_change?: string;
    can_change_username?: boolean;

    current_streak?: number;
    best_streak?: number;
    last_activity_date?: string;

    stats?: {
      total_unique_songs: number;
      total_entries: number;
      total_likes: number;
      total_dislikes: number;
      net_likes: number;
    };

    total_songs?: number;
    total_comments?: number;
    total_likes?: number;

    followers_count?: number;
    following_count?: number;
  };
  message?: string;
}

export const profileService = {
  async getProfileById(profileId: string): Promise<ProfileData> {
    try {
      const token = await getValidAccessToken();
      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await ApiClient.authorizedRequest<ProfileData>(
        `/profile/getProfileById?profileId=${profileId}`,
        token,
      );

      if (!response.success || !response.data) {
        throw new Error(response.error || "Could not load the profile");
      }

      return response.data;
    } catch (error: any) {
      console.error("Profile load error:", error);
      throw new Error(error?.message || "Could not load the profile");
    }
  },

  async updateUsername(newUsername: string): Promise<any> {
    try {
      const token = await getValidAccessToken();
      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await ApiClient.authorizedRequest<any>(`/profile/updateUsername`, token, {
        method: "POST",
        body: JSON.stringify({ newUsername }),
      });

      if (!response.success || !response.data) {
        throw new Error(response.error || "Could not update the username");
      }

      return response.data;
    } catch (error: any) {
      console.error("Username update error:", error);
      throw new Error(error?.message || "Could not update the username");
    }
  },

  async getProfileSongs(
    profileId: string,
    limit: number = 10,
    skip: number = 0,
    sortBy: string = "created_at",
    sortOrder: string = "desc",
  ): Promise<any> {
    try {
      const token = await getValidAccessToken();
      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await ApiClient.authorizedRequest<any>(`/profile/getProfileSongs`, token, {
        method: "POST",
        body: JSON.stringify({
          profileId,
          limit,
          skip,
          sortBy,
          sortOrder,
        }),
      });

      if (!response.success || !response.data) {
        throw new Error(response.error || "Could not load profile songs");
      }

      return response.data;
    } catch (error: any) {
      console.error("Profile songs error:", error);
      throw new Error(error?.message || "Could not load profile songs");
    }
  },

  async getProfileComments(profileId: string, limit: number = 10, skip: number = 0): Promise<any> {
    try {
      const response = await ApiClient.post(`/profile/getProfileComments`, {
        profileId,
        limit,
        skip,
      });
      return response.data;
    } catch (error: any) {
      console.error("Profile comments error:", error);
      throw new Error(error?.response?.data?.message || "Could not load profile comments");
    }
  },

  async toggleAnonymous(commentId: string, isAnonymous: boolean): Promise<any> {
    try {
      const token = await getValidAccessToken();
      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await ApiClient.authorizedRequest<any>(`/profile/toggleAnonymous`, token, {
        method: "POST",
        body: JSON.stringify({
          commentId,
          isAnonymous,
        }),
      });

      if (!response.success || !response.data) {
        throw new Error(response.error || "Could not change anonymity");
      }

      return response.data;
    } catch (error: any) {
      console.error("Anonymous toggle error:", error);
      throw new Error(error?.message || "Could not change anonymity");
    }
  },
};
