// src/hooks/useAuth.ts
// Wrapper hook for authentication

import { useAuthStore } from '../stores/authStore';

export const useAuth = () => {
  const { user, isAuthenticated, hasPermission, hasAnyPermission, hasRole, hasAnyRole } =
    useAuthStore();

  return {
    user,
    isAuthenticated,
    hasPermission,
    hasAnyPermission,
    hasRole,
    hasAnyRole,
  };
};
