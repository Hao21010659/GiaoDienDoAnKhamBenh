// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:6969/api',
  ENDPOINTS: {
    // BacSi endpoints
    BACSI: {
      GET_ALL: '/bacsi/get-all-bac-si',
      GET_BY_ID: (id: string) => `/bacsi/get-all-bac-si-by-id/${id}`,
      CREATE: '/bacsi/create-bac-si',
      UPDATE: (id: string) => `/bacsi/update-bac-si/${id}`,
      DELETE: (id: string) => `/bacsi/delete-bac-si/${id}`,
    },
    // DichVu endpoints
    DICHVU: {
      GET_ALL: '/dichvu/get-all-dich-vu',
      GET_BY_ID: (id: string) => `/dichvu/get-all-dich-vu-by-id/${id}`,
      CREATE: '/dichvu/create-dich-vu',
      UPDATE: (id: string) => `/dichvu/update-dich-vu/${id}`,
      DELETE: (id: string) => `/dichvu/delete-dich-vu/${id}`,
    },
    // TiepDon endpoints
    TIEPDON: {
      GET_ALL: '/tiepdon/get-tiep-don',
      CHECK_BUSY: '/tiepdon/check-busy',
    },
    // Auth endpoints
    AUTH: {
      LOGIN: '/auth/login',
    },
  }
};

// Helper function to build full API URL
export const buildApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
}; 