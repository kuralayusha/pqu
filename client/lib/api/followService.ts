import apiClient from "./apiClient";

export interface FollowStatus {
  isFollowing: boolean;
  canFollow: boolean;
  targetUserId: string;
  reason?: string;
}

export interface FollowAction {
  action: "followed" | "unfollowed";
  targetUserId: string;
  targetUserName: string;
  isFollowing: boolean;
  updatedCounts: {
    followers: number;
    following: number;
  };
}

export interface FollowUser {
  id: string;
  display_name: string;
  user_name: string;
  profile_image_url?: string;
  created_at: string;
  followed_at: string;
}

export interface FollowListResponse {
  userId: string;
  followers?: FollowUser[];
  following?: FollowUser[];
  pagination: {
    total: number;
    limit: number;
    skip: number;
    hasMore: boolean;
    returned: number;
  };
}

class FollowService {
  private baseUrl = "/follow";

  async toggleFollow(targetUserId: string): Promise<FollowAction> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/toggleFollow`, {
        targetUserId,
      });

      if (!response.data.success) {
        throw new Error(response.data.error || "Follow action failed");
      }

      return response.data.data;
    } catch (error: any) {
      console.error("Toggle follow error:", error);
      throw new Error(error.response?.data?.error || error.message || "Follow action failed");
    }
  }

  async checkFollowStatus(targetUserId: string): Promise<FollowStatus> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/checkFollowStatus?targetUserId=${targetUserId}`);

      if (!response.data.success) {
        throw new Error(response.data.error || "Could not check follow status");
      }

      return response.data.data;
    } catch (error: any) {
      console.error("Check follow status error:", error);
      throw new Error(error.response?.data?.error || error.message || "Could not check follow status");
    }
  }

  async getFollowers(userId: string, limit: number = 20, skip: number = 0): Promise<FollowListResponse> {
    try {
      const response = await apiClient.get(
        `${this.baseUrl}/getFollowers?userId=${userId}&limit=${limit}&skip=${skip}`,
      );

      if (!response?.data?.success) {
        throw new Error(response?.data?.error || "Could not load followers");
      }

      return response.data.data;
    } catch (error: any) {
      console.error("Get followers error:", error);
      throw new Error(error.response?.data?.error || error.message || "Could not load followers");
    }
  }

  async getFollowing(userId: string, limit: number = 20, skip: number = 0): Promise<FollowListResponse> {
    try {
      const response = await apiClient.get(
        `${this.baseUrl}/getFollowing?userId=${userId}&limit=${limit}&skip=${skip}`,
      );

      if (!response?.data?.success) {
        throw new Error(response?.data?.error || "Could not load following");
      }

      return response.data.data;
    } catch (error: any) {
      console.error("Get following error:", error);
      throw new Error(error.response?.data?.error || error.message || "Could not load following");
    }
  }
}

export const followService = new FollowService();
