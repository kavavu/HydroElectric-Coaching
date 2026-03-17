/**
 * HydroElite Coaching - API Client
 * Environment-driven configuration for stateless deployment
 */

// ============================================
// ENVIRONMENT CONFIGURATION
// ============================================

/**
 * API Base URL - Determined by environment
 * Uses environment variable for production, falls back to localhost for development
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Request timeout in milliseconds
 */
const REQUEST_TIMEOUT = 30000;

// ============================================
// HTTP CLIENT
// ============================================

/**
 * Custom error class for API errors
 */
export class APIError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.data = data;
  }
}

/**
 * Fetch with timeout support
 */
const fetchWithTimeout = async (url, options = {}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new APIError('Request timeout - please check your connection', 408);
    }
    throw error;
  }
};

/**
 * Make an API request
 */
const makeRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };
  
  // Add auth token if available
  const token = localStorage.getItem('hydroelite_token');
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetchWithTimeout(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });
    
    // Parse response
    let data = null;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    }
    
    // Handle errors
    if (!response.ok) {
      throw new APIError(
        data?.error || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        data
      );
    }
    
    return data;
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    
    // Network or other errors
    console.error('[API] Request failed:', error);
    throw new APIError(
      'Network error - please check your connection',
      0,
      { originalError: error.message }
    );
  }
};

// ============================================
// PUBLIC API METHODS
// ============================================

/**
 * Sessions API
 */
export const sessionsApi = {
  /**
   * Get all active sessions
   * @returns {Promise<{sessions: Array}>}
   */
  getAll: () => makeRequest('/api/sessions'),
  
  /**
   * Get a single session by ID
   * @param {number} id
   * @returns {Promise<{session: Object}>}
   */
  getById: (id) => makeRequest(`/api/sessions/${id}`),
};

/**
 * Products API
 */
export const productsApi = {
  /**
   * Get all available products
   * @returns {Promise<{products: Array}>}
   */
  getAll: () => makeRequest('/api/products'),
  
  /**
   * Get a single product by ID
   * @param {number} id
   * @returns {Promise<{product: Object}>}
   */
  getById: (id) => makeRequest(`/api/products/${id}`),
};

/**
 * Galas API
 */
export const galasApi = {
  /**
   * Get all active galas
   * @returns {Promise<{galas: Array}>}
   */
  getAll: () => makeRequest('/api/galas'),
  
  /**
   * Get a single gala by ID
   * @param {number} id
   * @returns {Promise<{gala: Object}>}
   */
  getById: (id) => makeRequest(`/api/galas/${id}`),
};

/**
 * Auth API (for admin)
 */
export const authApi = {
  /**
   * Login as admin
   * @param {string} username
   * @param {string} password
   * @returns {Promise<{access_token: string, admin: Object}>}
   */
  login: (username, password) => makeRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  }),
  
  /**
   * Get current admin info
   * @returns {Promise<{admin: Object}>}
   */
  getMe: () => makeRequest('/api/auth/me'),
  
  /**
   * Change admin password
   * @param {string} currentPassword
   * @param {string} newPassword
   * @returns {Promise<{message: string}>}
   */
  changePassword: (currentPassword, newPassword) => 
    makeRequest('/api/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    }),
};

/**
 * Health check API
 */
export const healthApi = {
  /**
   * Check API health status
   * @returns {Promise<{status: string, timestamp: string}>}
   */
  check: () => makeRequest('/health'),
};

// ============================================
// UTILITY EXPORTS
// ============================================

export { API_BASE_URL };
export default {
  sessions: sessionsApi,
  products: productsApi,
  galas: galasApi,
  auth: authApi,
  health: healthApi,
  APIError,
};
