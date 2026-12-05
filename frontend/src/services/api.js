import axios from 'axios';

const resolveApiBaseUrl = () => {
  const configured = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (!configured) return '/api';
  return configured.endsWith('/api') ? configured : `${configured}/api`;
};

const API = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 65000, // 65s to accommodate Render free-tier cold starts (30-60s)
});

// Lightweight non-blocking health pre-warm ping on initial app load
export const wakeUpBackendApi = () => API.get('/health', { timeout: 65000 }).catch(() => null);

// Attach JWT token to requests if available
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('bmo_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Client-Side In-Memory Cache & In-Flight Request Deduplication Store
const clientCache = new Map();
const inflightRequests = new Map();
const CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes

export const clearClientCache = (prefix = '') => {
  if (!prefix) {
    clientCache.clear();
  } else {
    for (const key of clientCache.keys()) {
      if (key.startsWith(prefix)) clientCache.delete(key);
    }
  }
};

// Auth APIs
export const getAuthConfigApi = () => API.get('/auth/config');
export const requestOtpApi = (phone) => API.post('/auth/request-otp', { phone });
export const verifyOtpApi = (data) => API.post('/auth/verify-otp', data);
export const requestEmailLoginOtpApi = (data) => API.post('/auth/request-email-login-otp', data);
export const verifyEmailLoginOtpApi = (data) => API.post('/auth/verify-email-login-otp', data);
export const getMeApi = () => API.get('/auth/me');
export const adminLoginApi = (data) => API.post('/auth/admin-login', data);
export const updateProfileApi = (data) => API.put('/auth/profile', data);
export const requestEmailOtpApi = (email) => API.post('/auth/request-email-otp', { email });
export const verifyEmailOtpApi = (data) => API.post('/auth/verify-email-otp', data);
export const googleLoginApi = (data) => API.post('/auth/google', data);
export const forgotPasswordApi = (data) => API.post('/auth/forgot-password', data);
export const resetPasswordApi = (data) => API.post('/auth/reset-password', data);

// Customer APIs with Fast Client Cache & In-Flight Deduplication
export const getRestaurantsApi = async (params = {}) => {
  const cacheKey = 'restaurants_' + JSON.stringify(params);
  const now = Date.now();
  const cached = clientCache.get(cacheKey);

  if (cached && (now - cached.timestamp < CACHE_TTL_MS)) {
    // Background re-fetch to keep fresh (deduped)
    if (!inflightRequests.has(cacheKey)) {
      const bgReq = API.get('/customer/restaurants', { params })
        .then((res) => {
          clientCache.set(cacheKey, { timestamp: Date.now(), data: res });
          return res;
        })
        .catch(() => null)
        .finally(() => inflightRequests.delete(cacheKey));
      inflightRequests.set(cacheKey, bgReq);
    }
    return cached.data;
  }

  if (inflightRequests.has(cacheKey)) {
    return inflightRequests.get(cacheKey);
  }

  const req = API.get('/customer/restaurants', { params })
    .then((res) => {
      clientCache.set(cacheKey, { timestamp: Date.now(), data: res });
      return res;
    })
    .finally(() => inflightRequests.delete(cacheKey));

  inflightRequests.set(cacheKey, req);
  return req;
};

export const getRestaurantDetailsApi = (id) => API.get(`/customer/restaurants/${id}`);

export const getRestaurantByIdApi = async (id) => {
  const cacheKey = `restaurant_${id}`;
  const now = Date.now();
  const cached = clientCache.get(cacheKey);

  if (cached && (now - cached.timestamp < CACHE_TTL_MS)) {
    if (!inflightRequests.has(cacheKey)) {
      const bgReq = API.get(`/customer/restaurants/${id}`)
        .then((res) => {
          clientCache.set(cacheKey, { timestamp: Date.now(), data: res });
          return res;
        })
        .catch(() => null)
        .finally(() => inflightRequests.delete(cacheKey));
      inflightRequests.set(cacheKey, bgReq);
    }
    return cached.data;
  }

  if (inflightRequests.has(cacheKey)) {
    return inflightRequests.get(cacheKey);
  }

  const req = API.get(`/customer/restaurants/${id}`)
    .then((res) => {
      clientCache.set(cacheKey, { timestamp: Date.now(), data: res });
      return res;
    })
    .finally(() => inflightRequests.delete(cacheKey));

  inflightRequests.set(cacheKey, req);
  return req;
};

export const checkRestaurantAvailabilityApi = (id, params) => 
  API.get(`/customer/restaurants/${id}/check-availability`, { params });

export const getRestaurantAvailableSlotsApi = (id, params) => 
  API.get(`/customer/restaurants/${id}/available-slots`, { params });

export const createBookingApi = async (data) => {
  clearClientCache('restaurants');
  return API.post('/customer/bookings', data);
};

export const addFoodToBookingApi = async (bookingId, data) => {
  clearClientCache('restaurants');
  return API.post(`/customer/bookings/${bookingId}/add-food`, data);
};

export const getMyHistoryApi = () => API.get('/customer/my-history');

export const addReviewApi = async (data) => {
  clearClientCache('restaurant_');
  return API.post('/customer/reviews', data);
};

// Provider & Partner Application APIs
export const submitRestaurantApplicationApi = (data) => API.post('/provider/register-application', data);
export const checkApplicationStatusApi = (email) => API.get('/provider/application-status', { params: { email } });
export const completeOnboardingApi = (data) => {
  clearClientCache();
  return API.post('/provider/complete-onboarding', data);
};
export const updateSeatingBreakdownApi = (data) => {
  clearClientCache();
  return API.put('/provider/seating-breakdown', data);
};
export const partnerLoginApi = (data) => API.post('/provider/partner-login', data);
export const getPartnerAnalyticsApi = (params = {}) => API.get('/provider/partner-analytics', { params });
export const verifyOwnerPasswordApi = (data) => API.post('/provider/verify-owner-password', data);
export const registerProviderApi = (data) => API.post('/provider/register', data);
export const registerRestaurantApi = (data) => {
  clearClientCache();
  return API.post('/provider/register-restaurant', data);
};
export const getMyRestaurantApi = () => API.get('/provider/my-restaurant');
export const saveMenuItemApi = (data) => {
  clearClientCache('restaurant_');
  return API.post('/provider/menu-items', data);
};
export const addMenuItemApi = (data) => {
  clearClientCache('restaurant_');
  return API.post('/provider/menu-items', data);
};
export const getMenuByRestaurantApi = (restaurantId) => API.get(`/provider/menu-items/${restaurantId}`);
export const deleteMenuItemApi = (id) => {
  clearClientCache('restaurant_');
  return API.delete(`/provider/menu-items/${id}`);
};
export const getKdsFeedApi = () => API.get('/provider/kds');
export const getKdsOrdersApi = (restaurantId, date) => API.get(`/provider/kds/${restaurantId}`, { params: { date } });
export const updateOrderStatusApi = (orderId, status) => API.patch(`/provider/orders/${orderId}/status`, { status });
export const createWalkInOrderApi = (data) => {
  clearClientCache();
  return API.post('/provider/walkin-booking', data);
};
export const createWalkInBookingApi = (data) => {
  clearClientCache();
  return API.post('/provider/walkin-booking', data);
};
export const releaseTableApi = (data) => {
  clearClientCache();
  return API.post('/provider/release-table', data);
};

// Staff & Payroll Management APIs (Owner Protected)
export const getStaffListApi = (restaurantId) => API.get(`/provider/staff/${restaurantId}`);
export const createStaffApi = (data) => API.post('/provider/staff', data);
export const updateStaffApi = (id, data) => API.put(`/provider/staff/${id}`, data);
export const deleteStaffApi = (id) => API.delete(`/provider/staff/${id}`);
export const resendStaffVerificationApi = (id) => API.post(`/provider/staff/${id}/resend-verification`);

export const getAttendanceApi = (restaurantId, params = {}) => API.get(`/provider/attendance/${restaurantId}`, { params });
export const markAttendanceApi = (data) => API.post('/provider/attendance', data);
export const markBulkAttendanceApi = (data) => API.post('/provider/attendance/bulk', data);

export const getMonthlyPayrollApi = (restaurantId, params = {}) => API.get(`/provider/payroll/${restaurantId}`, { params });
export const calculateMonthlyPayrollApi = (data) => API.post('/provider/payroll/calculate', data);
export const dispatchPayslipEmailApi = (data) => API.post('/provider/payroll/send-email', data);

// Payment APIs
export const createCashfreeOrderApi = (data) => API.post('/payments/create-order', data);
export const verifyCashfreePaymentApi = (cfOrderId) => API.get(`/payments/verify/${cfOrderId}`);

// Admin APIs
export const adminLoginDirectApi = (data) => API.post('/admin/login', data);
export const requestAdminPasswordOtpApi = (email) => API.post('/admin/request-password-otp', { email });
export const resetAdminPasswordApi = (data) => API.post('/admin/reset-password', data);

export const getAdminMetricsApi = () => API.get('/admin/metrics');
export const getAdminRestaurantsApi = () => API.get('/admin/restaurants');
export const getRestaurantDossierApi = (id) => API.get(`/admin/restaurants/${id}/dossier`);
export const togglePromoteRestaurantApi = (id) => {
  clearClientCache();
  return API.patch(`/admin/restaurants/${id}/promote`);
};
export const updateRestaurantStatusApi = (id, data) => {
  clearClientCache();
  return API.patch(`/admin/restaurants/${id}/status`, data);
};
export const deleteRestaurantApi = (id) => {
  clearClientCache();
  return API.delete(`/admin/restaurants/${id}`);
};
export const scheduleRestaurantRemovalApi = (id, data) => {
  clearClientCache();
  return API.post(`/admin/restaurants/${id}/schedule-removal`, data);
};
export const cancelRestaurantRemovalApi = (id) => {
  clearClientCache();
  return API.post(`/admin/restaurants/${id}/cancel-removal`);
};

export const getAdminReviewsApi = () => API.get('/admin/reviews');
export const deleteAdminReviewApi = (id) => API.delete(`/admin/reviews/${id}`);
export const getAdminUsersApi = () => API.get('/admin/users');
export const getUserDossierApi = (id) => API.get(`/admin/users/${id}/dossier`);
export const deleteAdminUserApi = (id) => API.delete(`/admin/users/${id}`);

export const getPendingApplicationsApi = (status = 'pending') =>
  API.get('/admin/restaurant-applications', { params: status ? { status } : {} });
export const approveRestaurantApplicationApi = (id) => {
  clearClientCache();
  return API.post(`/admin/approve-restaurant-application/${id}`);
};
export const approveAllApplicationsApi = () => {
  clearClientCache();
  return API.post('/admin/approve-all-applications');
};
export const rejectRestaurantApplicationApi = (id, data) => API.post(`/admin/reject-restaurant-application/${id}`, data);

export const getPlatformSettingsApi = () => API.get('/admin/settings');
export const updatePlatformSettingsApi = (data) => API.put('/admin/settings', data);
export const getPlatformExpensesApi = () => API.get('/admin/expenses');
export const addPlatformExpenseApi = (data) => API.post('/admin/expenses', data);

// Gemini AI Assistant API
export const getAiRecommendationApi = (data) => API.post('/ai/recommend', data);
