/**
 * API Configuration
 * Centralized configuration for API base URL
 */

// Get API base URL from environment variable, fallback to localhost for development
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

/**
 * Helper function to construct full API URL
 * @param {string} endpoint - API endpoint path (should start with /)
 * @returns {string} Full API URL
 *
 * @example
 * getApiUrl('/api/products') // returns 'http://localhost:8080/api/products'
 */
export const getApiUrl = (endpoint) => {
  // Remove trailing slash from base URL if exists
  const baseUrl = API_BASE_URL.replace(/\/$/, '');

  // Ensure endpoint starts with /
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

  return `${baseUrl}${path}`;
};

// Export default for convenience
export default {
  API_BASE_URL,
  getApiUrl
};
