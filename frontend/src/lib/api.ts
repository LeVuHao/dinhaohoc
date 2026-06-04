"use client";

import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "@/stores/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

let refreshPromise: Promise<{ accessToken: string; refreshToken: string }> | null = null;
let didForceLogout = false;

function isAuthRefreshRequest(config?: InternalAxiosRequestConfig) {
  const url = config?.url || "";
  return url.includes("/auth/refresh");
}

function forceLogoutOnce() {
  if (didForceLogout) return;
  didForceLogout = true;

  useAuthStore.getState().logout();
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
}

// Request interceptor - add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const token = useAuthStore.getState().accessToken;
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // If we already forced logout/redirect, don't keep trying refresh.
    if (didForceLogout) {
      return Promise.reject(error);
    }

    if (originalRequest._retry || isAuthRefreshRequest(originalRequest)) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const refreshToken = useAuthStore.getState().refreshToken;
      if (!refreshToken) {
        forceLogoutOnce();
        return Promise.reject(error);
      }

      if (!refreshPromise) {
        refreshPromise = axios
          .post(
            `${API_URL}/auth/refresh`,
            { refreshToken },
            {
              withCredentials: true,
            }
          )
          .then((response) => {
            const payload = response.data?.data ?? response.data;
            const { accessToken, refreshToken: newRefreshToken } = payload;
            useAuthStore.getState().setTokens(accessToken, newRefreshToken);
            return { accessToken, refreshToken: newRefreshToken };
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const { accessToken } = await refreshPromise;
      if (originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      }

      return api(originalRequest);
    } catch (refreshError) {
      forceLogoutOnce();
      return Promise.reject(refreshError);
    }
  }
);

export default api;

// Generic API helpers
export const apiGet = async <T>(url: string, params?: Record<string, unknown>) => {
  const response = await api.get<T>(url, { params });
  return response.data;
};

export const apiPost = async <T>(url: string, data?: unknown) => {
  const response = await api.post<T>(url, data);
  return response.data;
};

export const apiPut = async <T>(url: string, data?: unknown) => {
  const response = await api.put<T>(url, data);
  return response.data;
};

export const apiPatch = async <T>(url: string, data?: unknown) => {
  const response = await api.patch<T>(url, data);
  return response.data;
};

export const apiDelete = async <T>(url: string) => {
  const response = await api.delete<T>(url);
  return response.data;
};
