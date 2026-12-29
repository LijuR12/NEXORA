import axios from 'axios'

/**
 * Centralized Axios HTTP client for future Spring Boot REST API integration.
 *
 * How this works:
 * 1. Set VITE_API_BASE_URL in a `.env` file when your Spring Boot server is ready
 *    (example: VITE_API_BASE_URL=http://localhost:8080/api/v1).
 * 2. Every service file (dashboardService.js, employeeService.js, etc.) imports
 *    `api` instead of repeating base URLs, headers, or auth token logic.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

/**
 * Request Interceptor:
 * Automatically attaches a JWT Bearer token once authentication (Stage 2 + Spring Boot)
 * is connected. No tokens are hardcoded here.
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('nexora_access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

/**
 * Response Interceptor:
 * Central place to handle global API errors (e.g., 401 Unauthorized session expiry).
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Future hook: clear expired session or trigger token refresh flow.
      console.warn('Session expired or unauthorized. Connect Spring Boot auth handler here.')
    }
    return Promise.reject(error)
  }
)

export default api
