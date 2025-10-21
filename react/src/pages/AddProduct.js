import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Package2, X } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './AddProduct.css';

const AddProduct = () => {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    imageurl: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // API Base URL - Replace with your backend URL
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  // Create axios instance with auth headers
  const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    }
  });

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update API client headers when token changes
  useEffect(() => {
    apiClient.defaults.headers.common['Authorization'] = token ? `Bearer ${token}` : '';
  }, [token]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      // Try API call first, fallback to localStorage
      try {
        const response = await apiClient.get('/products');
        const productsData = response.data.products || response.data.data || response.data;
        setProducts(Array.isArray(productsData) ? productsData : []);
        console.log("Products loaded:", productsData);
      } catch (err) {
        console.error("API Error:", err);
        // Fallback to localStorage
        const savedProducts = JSON.parse(localStorage.getItem('products') || '[]');
        setProducts(savedProducts);
      }
      setError('');
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      stock: '',
      imageurl: ''
    });
    setEditingId(null);
    setError('');
  };

  const openModal = (product = null) => {
    if (product) {
      setFormData(product);
      setEditingId(product._id || product.id);
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Product name is required');
      return false;
    }
    if (!formData.description.trim()) {
      setError('Description is required');
      return false;
    }
    if (!formData.price || formData.price <= 0) {
      setError('Valid price is required');
      return false;
    }
    if (!formData.stock || formData.stock < 0) {
      setError('Valid stock quantity is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    try {
      if (editingId) {
        // Update product
        try {
          const response = await apiClient.put(`/products/${editingId}`, formData);
          const updatedProduct = response.data;
          setProducts(prev => prev.map(p => 
            (p._id || p.id) === editingId ? updatedProduct : p
          ));
          setSuccess('Product updated successfully');
        } catch (err) {
          console.error("Update product error:", err);
          // Fallback to localStorage
          const updatedProducts = products.map(p => 
            (p._id || p.id) === editingId ? { ...p, ...formData } : p
          );
          localStorage.setItem('products', JSON.stringify(updatedProducts));
          setProducts(updatedProducts);
          setSuccess('Product updated successfully');
        }
      } else {
        // Create new product
        try {
          const response = await apiClient.post('/products', formData);
          const newProduct = response.data;
          setProducts(prev => [...prev, newProduct]);
          setSuccess('Product created successfully');
        } catch (err) {
          console.error("Create product error:", err);
          // Fallback to localStorage
          const newProduct = {
            ...formData,
            _id: Date.now().toString(),
            price: parseFloat(formData.price),
            stock: parseInt(formData.stock),
            createdAt: new Date().toISOString()
          };
          const updatedProducts = [...products, newProduct];
          localStorage.setItem('products', JSON.stringify(updatedProducts));
          setProducts(updatedProducts);
          setSuccess('Product created successfully');
        }
      }

      setTimeout(() => {
        setSuccess('');
        closeModal();
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to save product');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        try {
          await apiClient.delete(`/products/${id}`);
          // Update products state after successful API call
          setProducts(prev => prev.filter(p => (p._id || p.id) !== id));
          setSuccess('Product deleted successfully');
        } catch (err) {
          console.error("Delete product error:", err);
          // Fallback to localStorage
          const updatedProducts = products.filter(p => (p._id || p.id) !== id);
          localStorage.setItem('products', JSON.stringify(updatedProducts));
          setProducts(updatedProducts);
          setSuccess('Product deleted successfully');
        }
        setTimeout(() => setSuccess(''), 1500);
      } catch (err) {
        setError('Failed to delete product');
      }
    }
  };

  return (
    <div className="add-product-page">
      <div className="container">
        <div className="page-header">
          <div className="header-content">
            <Package2 size={32} />
            <div>
              <h1>Product Management</h1>
              <p>Manage all your products in one place</p>
            </div>
          </div>
          <button
            onClick={() => openModal()}
            className="btn btn-primary add-btn"
          >
            <Plus size={18} />
            Add New Product
          </button>
        </div>

        {/* Alert Messages */}
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}
        {success && (
          <div className="alert alert-success">
            {success}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="loading-container">
            <div className="loading"></div>
            <p>Loading products...</p>
          </div>
        ) : (
          <>
            {/* Products Table */}
            <div className="table-wrapper">
              {products.length === 0 ? (
                <div className="no-products">
                  <Package2 size={48} />
                  <h3>No products yet</h3>
                  <p>Click the "Add New Product" button to create your first product</p>
                </div>
              ) : (
                <table className="products-table">
                  <thead>
                    <tr>
                      <th>Product Name</th>
                      <th>Description</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.length > 0 && products.map((product) => (
                      <tr key={product._id || product.id}>
                        <td>
                          <div className="product-cell">
                            {product.imageurl && (
                              <img src={product.imageurl} alt={product.name} className="product-thumb" />
                            )}
                            <span>{product.name}</span>
                          </div>
                        </td>
                        <td>
                          <span className="description-text">
                            {product.description ? product.description.substring(0, 50) + '...' : 'No description'}
                          </span>
                        </td>
                        <td>
                          <span className="price">${parseFloat(product.price).toFixed(2)}</span>
                        </td>
                        <td>
                          <span className={`stock ${product.stock === 0 ? 'out-of-stock' : ''}`}>
                            {product.stock} units
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button
                              onClick={() => openModal(product)}
                              className="btn btn-edit"
                              title="Edit product"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(product._id || product.id)}
                              className="btn btn-delete"
                              title="Delete product"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={closeModal} className="close-btn">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label htmlFor="name">Product Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter product name"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter product description"
                  className="form-input"
                  rows="4"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="price">Price *</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="Enter price"
                    step="0.01"
                    min="0"
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="stock">Stock Quantity *</label>
                  <input
                    type="number"
                    id="stock"
                    name="stock"
                    value={formData.stock}
                    onChange={handleInputChange}
                    placeholder="Enter stock quantity"
                    min="0"
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="imageurl">Image URL</label>
                <input
                  type="url"
                  id="imageurl"
                  name="imageurl"
                  value={formData.imageurl}
                  onChange={handleInputChange}
                  placeholder="Enter image URL (optional)"
                  className="form-input"
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={closeModal}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  {editingId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddProduct;
