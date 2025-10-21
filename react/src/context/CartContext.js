import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { cartAPI } from '../utils/api';

const CartContext = createContext();

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CART':
      return {
        ...state,
        items: action.payload.items || [],
        total: action.payload.total || 0,
        loading: false
      };
    
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };
    
    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
        total: 0
      };
    
    default:
      return state;
  }
};

const initialState = {
  items: [],
  total: 0,
  loading: false
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Load cart from backend on mount
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      loadCart();
    }
  }, []);

  const loadCart = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const cartData = await cartAPI.getCart();
      dispatch({ type: 'SET_CART', payload: cartData });
    } catch (error) {
      console.error('Failed to load cart:', error);
      dispatch({ type: 'SET_CART', payload: { items: [], total: 0 } });
    }
  };

  const addToCart = async (product) => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        const error = new Error('Please sign in to add items to cart');
        error.code = 'LOGIN_REQUIRED';
        throw error;
      }

      await cartAPI.addToCart(product._id || product.id, 1);
      await loadCart(); // Refresh cart from backend
    } catch (error) {
      throw error;
    }
  };

  const addToCartWithQuantity = async (product, quantity) => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        const error = new Error('Please sign in to add items to cart');
        error.code = 'LOGIN_REQUIRED';
        throw error;
      }

      await cartAPI.addToCart(product._id || product.id, quantity);
      await loadCart(); // Refresh cart from backend
    } catch (error) {
      throw error;
    }
  };

  const updateQuantity = async (productId, quantity) => {
    try {
      if (quantity <= 0) {
        await removeFromCart(productId);
      } else {
        await cartAPI.updateCartItem(productId, quantity);
        await loadCart(); // Refresh cart from backend
      }
    } catch (error) {
      throw error;
    }
  };

  const removeFromCart = async (productId) => {
    try {
      await cartAPI.removeFromCart(productId);
      await loadCart(); // Refresh cart from backend
    } catch (error) {
      throw error;
    }
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const getTotalPrice = () => {
    return state.total || 0;
  };

  const getTotalItems = () => {
    return state.items.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        total: state.total,
        loading: state.loading,
        addToCart,
        addToCartWithQuantity,
        updateQuantity,
        removeFromCart,
        clearCart,
        getTotalPrice,
        getTotalItems,
        loadCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};