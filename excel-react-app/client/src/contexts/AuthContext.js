import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const token = sessionStorage.getItem('token');
        if (!token) {
          setLoading(false);
          return;
        }

        // Set the token in the API headers for verification
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        const response = await api.get('/api/auth/verify');
        setUser({
          id: response.data.id,
          username: response.data.username,
          role: response.data.role
        });
      } catch (error) {
        console.error('Auth verification failed:', error);
        // Clear invalid token
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('role');
        delete api.defaults.headers.common['Authorization'];
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyAuth();
  }, []);

  const login = async (username, password) => {
    try {
      // Try admin login first
      try {
        const adminResponse = await api.post('/api/auth/login/admin', {
          username,
          password
        });
        
        sessionStorage.setItem('token', adminResponse.data.token);
        sessionStorage.setItem('role', 'admin');
        
        // Set the token in API headers
        api.defaults.headers.common['Authorization'] = `Bearer ${adminResponse.data.token}`;
        
        setUser({
          id: adminResponse.data.id,
          username,
          role: 'admin'
        });
        
        return { success: true, role: 'admin' };
      } catch (adminError) {
        // Admin login failed, try user login
        const userResponse = await api.post('/api/auth/login/user', {
          username,
          password
        });
        
        sessionStorage.setItem('token', userResponse.data.token);
        sessionStorage.setItem('role', 'user');
        
        // Set the token in API headers
        api.defaults.headers.common['Authorization'] = `Bearer ${userResponse.data.token}`;
        
        setUser({
          id: userResponse.data.id,
          username,
          role: 'user'
        });
        
        return { success: true, role: 'user' };
      }
    } catch (error) {
      return { success: false, error: error.response?.data?.error || 'Login failed' };
    }
  };

  const logout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('role');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const isAdmin = user?.role === 'admin';
  const isUser = user?.role === 'user';

  const value = {
    user,
    loading,
    login,
    logout,
    isAdmin,
    isUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
