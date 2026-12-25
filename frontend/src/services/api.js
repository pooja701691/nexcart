import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'blinkit_access_token';
export const REFRESH_TOKEN_STORAGE_KEY = 'blinkit_refresh_token';
export const USER_STORAGE_KEY = 'blinkit_user';

export function getErrorMessage(error) {
  if (!error.response) {
    return 'Network error: Unable to reach the server. Please check if the backend service is running.';
  }
  const { status, data } = error.response;
  const serverMessage = data?.message || data?.error;
  if (status === 401) return serverMessage || 'Unauthorized. Please log in again.';
  if (status === 403) return serverMessage || 'Forbidden. You do not have permission to perform this action.';
  if (status === 404) return serverMessage || 'Resource not found.';
  if (status >= 500) return serverMessage || 'Internal server error. Please try again later.';
  return serverMessage || 'Request failed. Please check your input.';
}

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

export function createServiceClient(baseURL) {
  const client = axios.create({
    baseURL,
    headers: {
      'Content-Type': 'application/json',
    },
    timeout: 15000,
  });

  client.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;
      if (
        error.response?.status === 401 &&
        !originalRequest._retry &&
        !originalRequest.url?.includes('/login') &&
        !originalRequest.url?.includes('/register') &&
        !originalRequest.url?.includes('/refresh')
      ) {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
        if (!refreshToken) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          localStorage.removeItem(USER_STORAGE_KEY);
          window.dispatchEvent(new Event('auth:logout'));
          return Promise.reject(error);
        }

        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return client(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const authBase = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:4001/api/auth';
          const res = await axios.post(`${authBase}/refresh`, { refreshToken });
          const newAccessToken = res.data?.data?.accessToken || res.data?.accessToken;
          const newRefreshToken = res.data?.data?.refreshToken || res.data?.refreshToken;

          if (newAccessToken) {
            localStorage.setItem(TOKEN_STORAGE_KEY, newAccessToken);
            if (newRefreshToken) {
              localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, newRefreshToken);
            }
            processQueue(null, newAccessToken);
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return client(originalRequest);
          }
        } catch (refreshError) {
          processQueue(refreshError, null);
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
          localStorage.removeItem(USER_STORAGE_KEY);
          window.dispatchEvent(new Event('auth:logout'));
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    }
  );

  return client;
}
