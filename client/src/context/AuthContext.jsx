import { createContext, useContext, useEffect, useState } from 'react';
import { loginUser, registerUser, logoutUser, subscribeAuth } from '../firebase/firebaseService';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token') || null);

  useEffect(() => {
    // Subscribe to Auth status updates
    const unsubscribe = subscribeAuth((userProfile) => {
      setUser(userProfile);
      if (userProfile) {
        localStorage.setItem('token', userProfile.token || userProfile.id);
        setToken(userProfile.token || userProfile.id);
      } else {
        localStorage.removeItem('token');
        setToken(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const userProfile = await loginUser(email, password);
      setUser(userProfile);
      const userToken = userProfile.token || userProfile.id;
      localStorage.setItem('token', userToken);
      setToken(userToken);
      return userProfile;
    } finally {
      setLoading(false);
    }
  };

  const register = async (formDetails) => {
    setLoading(true);
    try {
      const userProfile = await registerUser(
        formDetails.name,
        formDetails.email,
        formDetails.password,
        formDetails.phone,
        formDetails.address
      );
      setUser(userProfile);
      const userToken = userProfile.token || userProfile.id;
      localStorage.setItem('token', userToken);
      setToken(userToken);
      return userProfile;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await logoutUser();
      setUser(null);
      setToken(null);
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
