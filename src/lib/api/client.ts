import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from "axios";

// Use relative URL so requests go through Next.js rewrites proxy → no CORS
const BASE_URL = "";

let isRefreshing = false;
let failedQueue: Array<{ resolve: (t: string) => void; reject: (e: unknown) => void }> = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token!);
  });
  failedQueue = [];
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: "https://localhost:57619", // Direct to .NET, skipping Next.js rewrites
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

// Attach Bearer token from Zustand persisted store
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("hms-auth");
      if (stored) {
        const parsed = JSON.parse(stored);
        const token = parsed?.state?.token;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch {
      // ignore parse errors
    }
  }
  return config;
});

// Handle 401 — silent token refresh
apiClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const stored = localStorage.getItem("hms-auth");
        if (!stored) throw new Error("No auth");
        const parsed = JSON.parse(stored);
        const refreshToken = parsed?.state?.refreshToken;
        if (!refreshToken) throw new Error("No refresh token");

        const { data } = await axios.post("/api/auth/refresh-token", { refreshToken });

        // Update persisted store
        parsed.state.token = data.token;
        parsed.state.refreshToken = data.refreshToken;
        localStorage.setItem("hms-auth", JSON.stringify(parsed));

        processQueue(null, data.token);
        originalRequest.headers.Authorization = `Bearer ${data.token}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem("hms-auth");
        if (typeof window !== "undefined") {
          window.location.href = "/login/hospital";
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
