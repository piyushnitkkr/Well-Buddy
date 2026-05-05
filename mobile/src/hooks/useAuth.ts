import { useAuthContext } from '../context/AuthContext';

/**
 * Convenience hook to access auth state from any component.
 * Returns firebaseUser, backendUser, isLoading, isAuthenticated, logout.
 */
const useAuth = () => {
  return useAuthContext();
};

export default useAuth;
