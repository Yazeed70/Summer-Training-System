import axios from 'axios';
import { toast } from 'sonner';
import i18n from '../i18n';
import { useAuthStore } from '../store/useAuthStore';
import { showErrorModal } from '../store/useErrorModalStore';
import { formatApiError } from '../utils/errorUtils';

// Global flag to prevent 401 redirect loops / race conditions
let isRedirectingToLogin = false;

export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Bearer Token
axiosClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Parse RFC 7807 ProblemDetails & Handle Global Errors
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const config = error.config || {};
    const status = error.response?.status;
    const formattedError = formatApiError(error);

    // 1. Prevent 401 Unauthorized Redirect Loops
    if (status === 401) {
      if (!config.skipAuthRedirect && !isRedirectingToLogin) {
        isRedirectingToLogin = true;
        
        toast.error(i18n.t('errors.sessionEnded'), {
          description: i18n.t('errors.sessionEndedBody'),
        });

        // Signing out sends every protected page to the sign-in page, and the message above stays on screen
        useAuthStore.getState().logout();

        // Other requests of the same page may still come back with a 401
        setTimeout(() => {
          isRedirectingToLogin = false;
        }, 3000);
      }
      return Promise.reject(error);
    }

    // 2. Forms that show their own errors ask to skip the pop-up
    if (config.skipGlobalErrorModal) {
      return Promise.reject(error);
    }

    // 3. Everything else, including fields the server refused, is explained in the error pop-up
    showErrorModal({
      title: formattedError.title,
      message: formattedError.message,
      errorCode: formattedError.errorCode,
      traceId: formattedError.traceId,
      status: formattedError.status,
      validationErrors: formattedError.validationErrors,
    });

    return Promise.reject(error);
  }
);
