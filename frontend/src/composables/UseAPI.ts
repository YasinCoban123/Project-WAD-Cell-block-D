import { useAuth } from "./UseAuth";
import { useRouter } from "vue-router";

const API_BASE = "http://localhost:3000";

export function useAPI() {
  const { token, logout } = useAuth();
  const router = useRouter();

  async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers = new Headers(options.headers);
    // If you're gonna upload images later, you'll need to adjust this
    headers.set("Content-Type", "application/json");

    if (token) {
      headers.set("Authorization", `Bearer ${token.value}`);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      logout();
      router.push("/login"); // Smooth transition to login
      throw new Error("Session expired"); // stop executing and log the error
    }

    // if (!response.ok) {
    //     throw new Error(`Server responded with status: ${response.status}`);
    // }

    if (!response.ok) {
      const data = await response.json().catch(() => null);

      throw new Error(data?.error ?? `Server responded with status: ${response.status}`);
    }

    // DELETE returns 204 without a JSON response. No need to parse that.
    if (response.status === 204) {
      return undefined as T;
    }
    return response.json();
  }
  return { request };
}
