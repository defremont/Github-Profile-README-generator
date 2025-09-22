import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 second timeout for AI operations
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('github_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('github_token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// GitHub API endpoints
export const githubAPI = {
  getProfile: (username, options = {}) => {
    const params = new URLSearchParams();
    if (options.includePrivate) params.append('includePrivate', 'true');
    if (options.detailed !== false) params.append('detailed', 'true');
    
    const queryString = params.toString();
    const url = `/github/profile/${username}${queryString ? `?${queryString}` : ''}`;
    
    return api.get(url);
  },

  getRepository: (owner, repo) => {
    return api.get(`/github/repository/${owner}/${repo}`);
  },

  getRateLimit: () => {
    return api.get('/github/rate-limit');
  },

  validateToken: (token) => {
    return api.post('/github/validate-token', { token });
  },

  searchUsers: (query, limit = 10) => {
    return api.get(`/github/search/users/${query}?limit=${limit}`);
  },
};

// AI API endpoints
export const aiAPI = {
  getSupportedProviders: () => {
    return api.get('/ai/providers');
  },

  generateReadme: (data) => {
    return api.post('/ai/generate-readme', data);
  },

  generateProjects: (data) => {
    return api.post('/ai/generate-projects', data);
  },

  generateSummary: (data) => {
    return api.post('/ai/generate-summary', data);
  },

  generateSkills: (data) => {
    return api.post('/ai/generate-skills', data);
  },

  generateAchievements: (data) => {
    return api.post('/ai/generate-achievements', data);
  },

  getUsageStats: () => {
    return api.get('/ai/usage-stats');
  },
};

// Utility functions
export const handleAPIError = (error) => {
  if (error.response) {
    // Server responded with an error status
    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        return data.error || 'Invalid request parameters';
      case 401:
        return 'Authentication required or token invalid';
      case 403:
        return data.error || 'Access denied or rate limit exceeded. If you\'re seeing frequent rate limit errors, consider adding a GitHub token in the settings.';
      case 404:
        return 'User or repository not found';
      case 429:
        return data.error || 'Rate limit exceeded. Please try again later.';
      case 500:
        return 'Server error. Please try again later.';
      default:
        return data.error || `Request failed with status ${status}`;
    }
  } else if (error.request) {
    // Request was made but no response received
    return 'Network error. Please check your connection and try again.';
  } else {
    // Something else happened
    return error.message || 'An unexpected error occurred';
  }
};

export const isRateLimitError = (error) => {
  return error.response?.status === 429;
};

export const getRetryAfter = (error) => {
  return error.response?.headers?.['retry-after'] || 
         error.response?.data?.retryAfter || 
         60;
};

export default api;