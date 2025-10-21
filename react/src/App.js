import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import SignUp from './pages/SignUp';
import SignIn from './pages/SignIn';
import ProductListing from './pages/ProductListing';
import ProductDetail from './pages/ProductDetail';
import AddProduct from './pages/AddProduct';
import Cart from './pages/Cart';
import CheckoutSuccess from './pages/CheckoutSuccess';
import PrivateRoute from './components/PrivateRoute';
import ViewOrders from './pages/ViewOrders'
import './App.css';

function App() {


  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <div className="App">
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/signin" element={<SignIn />} />
                
                {/* Protected Routes */}
                <Route path="/products" element={
                  <PrivateRoute>
                    <ProductListing />
                  </PrivateRoute>
                } />
                <Route path="/product/:id" element={
                  <PrivateRoute>
                    <ProductDetail />
                  </PrivateRoute>
                } />
                <Route path="/add-product" element={
                  <PrivateRoute>
                    <AddProduct />
                  </PrivateRoute>
                } />
                <Route path="/cart" element={
                  <PrivateRoute>
                    <Cart />
                  </PrivateRoute>
                } />
                <Route path="/checkout-success" element={
                  <PrivateRoute>
                    <CheckoutSuccess />
                  </PrivateRoute>
                } />
                <Route path="/orders" element={
                  <PrivateRoute>
                    <ViewOrders />
                  </PrivateRoute>
                } />
                
                {/* Redirect unknown routes to home */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;