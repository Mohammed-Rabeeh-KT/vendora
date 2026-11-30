import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5001/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let onTokenRefreshed = null;
let onSessionExpired = null;
let refreshPromise = null;

export const registerAuthHandlers = ({ onRefresh, onLogout }) => {
  onTokenRefreshed = onRefresh;
  onSessionExpired = onLogout;
};

// Request Interceptor: automatically attach JWT access token if logged in
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("vendora_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: automatically refresh expired access token using HTTP-only cookie
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || "";

    const isAuthRoute =
      url.includes("/auth/login") ||
      url.includes("/auth/register") ||
      url.includes("/auth/refresh") ||
      url.includes("/auth/logout") ||
      url.includes("/admin/login");

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthRoute) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = api
            .post("/auth/refresh")
            .then((res) => res.data)
            .finally(() => {
              refreshPromise = null;
            });
        }

        const data = await refreshPromise;
        localStorage.setItem("vendora_token", data.token);
        localStorage.setItem("vendora_user", JSON.stringify(data.user));
        onTokenRefreshed?.(data);

        originalRequest.headers.Authorization = `Bearer ${data.token}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem("vendora_token");
        localStorage.removeItem("vendora_user");
        onSessionExpired?.();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
