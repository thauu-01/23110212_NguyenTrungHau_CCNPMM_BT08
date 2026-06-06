import axios from 'axios';

let _accessToken = null;

export const getAccessToken = () => _accessToken;
export const setAccessToken = (token) => {
  _accessToken = token;
};

const instance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  withCredentials: true
});

instance.interceptors.request.use(function (config) {
  if (_accessToken) {
    config.headers.Authorization = `Bearer ${_accessToken}`;
  }
  return config;
}, function (error) {
  return Promise.reject(error);
});

// Queue to handle multiple concurrent 401 errors
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

instance.interceptors.response.use(function (response) {
  if (response && response.data) return response.data;
  return response;
}, async function (error) {
  const originalRequest = error.config;
  
  // Do not intercept refresh token requests to avoid loops
  if (originalRequest.url.includes('/v1/api/refresh')) {
    return Promise.reject(error);
  }

  if (error.response?.status === 401 && !originalRequest._retry) {
    if (isRefreshing) {
      return new Promise(function(resolve, reject) {
        failedQueue.push({ resolve, reject });
      }).then(token => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return instance(originalRequest);
      }).catch(err => {
        return Promise.reject(err);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/v1/api/refresh`, {}, { withCredentials: true });
      if (res && res.data && res.data.EC === 0) {
        const newAccessToken = res.data.access_token;
        setAccessToken(newAccessToken);
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        processQueue(null, newAccessToken);
        return instance(originalRequest);
      } else {
        setAccessToken(null);
        processQueue(new Error('Refresh token expired or invalid'), null);
      }
    } catch (refreshError) {
      setAccessToken(null);
      processQueue(refreshError, null);
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
  return Promise.reject(error);
});

export default instance;
