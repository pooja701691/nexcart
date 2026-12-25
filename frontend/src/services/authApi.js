import { createServiceClient } from './api';

const authClient = createServiceClient(
  import.meta.env.VITE_AUTH_API_URL || 'http://localhost:4001/api/auth'
);

export const authApi = {
  register: (data) => authClient.post('/register', data).then((r) => r.data),
  login: (data) => authClient.post('/login', data).then((r) => r.data),
  refresh: (refreshToken) => authClient.post('/refresh', { refreshToken }).then((r) => r.data),
  logout: (refreshToken) => authClient.post('/logout', { refreshToken }).then((r) => r.data),
  getMe: () => authClient.get('/me').then((r) => r.data),
  changePassword: (data) => authClient.patch('/change-password', data).then((r) => r.data),
};
