import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext();

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        error: null
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null
      };
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        loading: false
      };
    case 'INIT_AUTH':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: !!action.payload.token,
        loading: false
      };
    default:
      return state;
  }
};

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true, // Set to true initially to check token
  error: null
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Validate token on app load
  useEffect(() => {
    const validateToken = async () => {
      try {
        const token = localStorage.getItem('authToken');
        const user = localStorage.getItem('user');
        
        if (token && user) {
          // Token and user exist, validate the token
          try {
            // Verify token is still valid by making an API call
            const response = await authAPI.validateToken(token);
            if (response) {
              // Token is valid
              dispatch({
                type: 'INIT_AUTH',
                payload: {
                  token,
                  user: JSON.parse(user)
                }
              });
              return;
            }
          } catch (err) {
            // Token is invalid, clear storage
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
          }
        }
        
        // No token or invalid token
        dispatch({
          type: 'INIT_AUTH',
          payload: { token: null, user: null }
        });
      } catch (error) {
        console.error('Token validation error:', error);
        dispatch({
          type: 'INIT_AUTH',
          payload: { token: null, user: null }
        });
      }
    };
    
    validateToken();
  }, []);

  const login = useCallback(async (email, password) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      // Call API
      const response = await authAPI.login(email, password);
      
      const token = response.token || response.data?.token;
      const user = response.user || response.data?.user;
      
      if (token && user) {
        const userWithoutPassword = { id: user.id, name: user.name, email: user.email };
        
        // Store token and user
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(userWithoutPassword));
        
        dispatch({
          type: 'LOGIN',
          payload: {
            token,
            user: userWithoutPassword
          }
        });
        return { success: true };
      } else {
        dispatch({ type: 'SET_ERROR', payload: 'Login failed - No token received' });
        return { success: false, error: 'Login failed' };
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || 'Login failed';
      dispatch({ type: 'SET_ERROR', payload: errorMsg });
      return { success: false, error: errorMsg };
    }
  }, []);

  const signup = useCallback(async (name, email, password) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      // Call API
      const response = await authAPI.signup(name, email, password);
      
      const token = response.token || response.data?.token;
      const user = response.user || response.data?.user;
      
      if (token && user) {
        const userWithoutPassword = { id: user.id, name: user.name, email: user.email };
        
        // Store token and user
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(userWithoutPassword));
        
        dispatch({
          type: 'LOGIN',
          payload: {
            token,
            user: userWithoutPassword
          }
        });
        return { success: true };
      } else {
        dispatch({ type: 'SET_ERROR', payload: 'Signup failed - No token received' });
        return { success: false, error: 'Signup failed' };
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || 'Signup failed';
      dispatch({ type: 'SET_ERROR', payload: errorMsg });
      return { success: false, error: errorMsg };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    dispatch({ type: 'LOGOUT' });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'SET_ERROR', payload: null });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        signup,
        logout,
        clearError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};