import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://backendcommunity-v4eu.onrender.com';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token and user-id to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  const user = localStorage.getItem('user');
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  if (user) {
    try {
      const userData = JSON.parse(user);
      config.headers['user-id'] = userData._id;
    } catch (e) {
      // Handle invalid JSON
    }
  }
  
  return config;
});

export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  verifyOtp: (email: string, otp: string) => api.post('/auth/verify-otp', { email, otp }),
  resetPassword: (data: any) => api.post('/auth/reset-password', data),
  getProfile: () => api.get('/user/profile'),
  getLoginHistory: () => api.get('/user/login-history'),
  updateLanguage: (language: string) => api.post('/user/language', { language })
};

export const postAPI = {
  createPost: (data: any) => api.post('/posts', data),
  getPosts: () => api.get('/posts'),
  getPostCount: () => api.get('/posts/today-count'),
  likePost: (postId: string) => api.post(`/posts/${postId}/like`, {}),
  sharePost: (postId: string) => api.post(`/posts/${postId}/share`, {}),
  commentPost: (postId: string, userId: string, text: string) => 
    api.post(`/posts/${postId}/comment`, { userId, text })
};

export const rewardAPI = {
  getRewards: () => api.get('/rewards/list'),
  transferPoints: (data: any) => api.post('/rewards/transfer', data),
  getLeaderboard: () => api.get('/rewards/leaderboard'),
  checkBadges: () => api.post('/rewards/check-badges', {})
};

export const subscriptionAPI = {
  createPayment: (plan: string) => api.post('/subscription/create-checkout', { plan })
};

export const friendAPI = {
  addFriend: (friendId: string) => api.post(`/friends/add`, { friendId }),
  getFriends: () => api.get(`/friends/list`)
};

export default api;
