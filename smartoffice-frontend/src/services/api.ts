import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v2',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  // Inject default tenant context headers
  const tenantId = typeof window !== 'undefined' ? localStorage.getItem('tenantId') || 'tenant-default' : 'tenant-default';
  const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') || 'user-123' : 'user-123';
  
  config.headers['x-tenant-id'] = tenantId;
  config.headers['x-user-id'] = userId;
  config.headers['x-correlation-id'] = `web-${Date.now().toString(36)}`;
  
  return config;
});

export default api;
