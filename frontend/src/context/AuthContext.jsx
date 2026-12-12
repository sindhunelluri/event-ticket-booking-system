
import { createContext, useContext, useState } from 'react';
import { apiRequest } from '../api/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = sessionStorage.getItem('event_booking_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = async (email, password) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    sessionStorage.setItem('event_booking_token', data.token);
    sessionStorage.setItem('event_booking_user', JSON.stringify(data.user));
    setUser(data.user);

    return data;
  };

  const register = async (name, email, password) => {
    return apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    sessionStorage.setItem('event_booking_user', JSON.stringify(updatedUser));
  };

  const logout = () => {
    sessionStorage.removeItem('event_booking_token');
    sessionStorage.removeItem('event_booking_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, updateUser, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;

export const useAuth = () => useContext(AuthContext);
