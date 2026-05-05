import axios from 'axios';

// Dynamically use the Vite env var or default to localhost
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
});

// 1. Intercept every request and attach the JWT token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));

// 2. Intercept 401 Unauthorized errors and silently refresh the token
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        
        if (error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const refreshToken = localStorage.getItem('refresh_token');
                // Ask Django for a new access token
                const res = await axios.post(`${import.meta.env.VITE_API_URL}/token/refresh/`, { refresh: refreshToken });
                
                // Save the new token and retry the original failed request
                localStorage.setItem('access_token', res.data.access);
                api.defaults.headers.common['Authorization'] = `Bearer ${res.data.access}`;
                return api(originalRequest);
                
            } catch (err) {
                // If refresh token is totally dead, force a login
                window.location.href = '/login'; 
            }
        }
        return Promise.reject(error);
    }
);

export const getTickets = (params) => api.get('/tickets/', { params });
export const updateTicket = (id, data) => api.patch(`/tickets/${id}/`, data);

export default api;