// src/services/api/axiosInstance.ts
import axios from "axios";
import Cookies from "js-cookie";
import { getEnvUrl } from "@/shared/config/env";
import { getRefreshToken } from "../utils/refreshTokenHandler";
import {
  getRememberMePreference,
  setAuthCookies,
} from "../utils/authPersistence";
import { handleSessionExpiry } from "./sessionExpiry";

if (!import.meta.env.VITE_API_URL) {
  console.warn("Missing VITE_API_URL — IAM axios instance has no base URL");
}

const axiosInstance = axios.create({
  baseURL: getEnvUrl("VITE_API_URL"),
});

// Attach auth token and CSRF defence header to every request
axiosInstance.interceptors.request.use((config) => {
  const token = Cookies.get("auth-token");
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  // X-Requested-With prevents CSRF via browser-native form/fetch without custom headers
  config.headers["X-Requested-With"] = "XMLHttpRequest";
  return config;
});

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

const skipRefreshUrls = [
  "/auth/login",
  "/auth/refresh",
  "/auth/refresh-token",
  "auth/me",
];

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // 🔒 Skip refresh logic for specific URLs
    const shouldSkip = skipRefreshUrls.some((url) =>
      originalRequest.url?.includes(url),
    );

    if (shouldSkip) {
      return Promise.reject(error);
    }
    const rememberMe = getRememberMePreference();

    if (error.response?.status === 401 && !originalRequest._retry) {
      // A session that never existed can't expire. If the user has no tokens
      // at all (e.g. public set-password/reset-password pages hitting an authed
      // endpoint), treat 401 as plain "unauthenticated" — no cookie wipe, no
      // "session expired" toast, no /login redirect.
      if (!Cookies.get("auth-token") && !Cookies.get("refresh-token")) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = "Bearer " + token;
            return axiosInstance(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;
      try {
        const refreshToken = Cookies.get("refresh-token");
        if (!refreshToken) {
          throw new Error("missing-refresh-token");
        }

        const newToken = await getRefreshToken(refreshToken);
        const updatedToken = newToken.data.token;
        const updatedRefreshToken = newToken.data.refreshToken;
        processQueue(null, newToken.data.token);
        setAuthCookies({
          token: updatedToken,
          refreshToken: updatedRefreshToken,
          rememberMe,
        });
        originalRequest.headers["Authorization"] = `Bearer ${updatedToken}`;
        return axiosInstance(originalRequest);
      } catch (err) {
        processQueue(err, null);
        handleSessionExpiry();
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
