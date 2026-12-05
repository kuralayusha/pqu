import { API_URL } from "../config";
import { getValidAccessToken } from "../auth";

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  status?: number;
}

async function request<T = any>(
  endpoint: string,
  options: RequestInit = {},
  token?: string,
): Promise<ApiResponse<T>> {
  const accessToken = token || (await getValidAccessToken());
  if (!accessToken) return { success: false, error: "Authentication required", status: 401 };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { success: false, error: body.error || `HTTP ${response.status}`, status: response.status };
    }
    return { success: true, data: body, status: response.status };
  } catch {
    return { success: false, error: "Network error. Check your connection.", status: 0 };
  }
}

const ApiClient = {
  get: <T = any>(endpoint: string) => request<T>(endpoint),
  post: <T = any>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: "POST", body: JSON.stringify(body) }),
  authorizedRequest: <T = any>(endpoint: string, token: string, options: RequestInit = {}) =>
    request<T>(endpoint, options, token),
};

export default ApiClient;
