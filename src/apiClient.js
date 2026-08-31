import axios from 'axios';

export const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL
});

// 1. REQUEST INTERCEPTOR: Attach the password before leaving
apiClient.interceptors.request.use((config) => {
    const savedPassword = localStorage.getItem('choir_app_password');
    if (savedPassword) {
        config.headers['X-API-KEY'] = savedPassword;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// 2. RESPONSE INTERCEPTOR: Catch 401 errors coming back
apiClient.interceptors.response.use(
    (response) => {
        // If the request was successful, just pass the data through normally
        return response;
    }, 
    (error) => {
        if (error.response && error.response.status === 401) {
            // The password was wrong or expired! 
            // Clear the bad password from storage
            localStorage.removeItem('choir_app_password');
            
            // Redirect to login route if not already on the login page
            if (window.location.pathname !== '/login') {
                window.location.href = '/login'; 
            }
        }
        return Promise.reject(error);
    }
);