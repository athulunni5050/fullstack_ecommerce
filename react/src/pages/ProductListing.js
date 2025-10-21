import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Search, ShoppingCart, Package2, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import './ProductListing.css';
import { productAPI } from '../utils/api';
import Modal from '../components/Modal';

const ProductListing = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [filterBy, setFilterBy] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage, setProductsPerPage] = useState(6);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [addedProduct, setAddedProduct] = useState(null);
  
  const { addToCart } = useCart();

  useEffect(() => {
    loadProducts();
  }, []);

  // Fallback effect to load from localStorage if products array is empty
  useEffect(() => {
    if (products.length === 0 && !loading && !error) {
      const savedProducts = JSON.parse(localStorage.getItem('products') || '[]');
      if (savedProducts.length > 0) {
        console.log('Loading fallback products from localStorage:', savedProducts.length);
        setProducts(savedProducts);
      } else {
        // If no products in localStorage, create some sample products
        const sampleProducts = [
          {
            _id: '1',
            name: 'Wireless Mouse',
            description: 'Ergonomic wireless mouse with adjustable DPI',
            price: 29.99,
            stock: 50,
            imageurl: 'https://via.placeholder.com/300x200?text=Wireless+Mouse'
          },
          {
            _id: '2',
            name: 'Mechanical Keyboard',
            description: 'RGB mechanical keyboard with blue switches',
            price: 89.99,
            stock: 25,
            imageurl: 'https://via.placeholder.com/300x200?text=Mechanical+Keyboard'
          },
          {
            _id: '3',
            name: 'Gaming Headset',
            description: '7.1 surround sound gaming headset with microphone',
            price: 79.99,
            stock: 30,
            imageurl: 'https://via.placeholder.com/300x200?text=Gaming+Headset'
          },
          {
            _id: '4',
            name: 'USB-C Hub',
            description: 'Multi-port USB-C hub with HDMI, USB 3.0, and SD card reader',
            price: 49.99,
            stock: 15,
            imageurl: 'https://via.placeholder.com/300x200?text=USB-C+Hub'
          },
          {
            _id: '5',
            name: 'Wireless Charger',
            description: 'Fast wireless charging pad with LED indicator',
            price: 24.99,
            stock: 40,
            imageurl: 'https://via.placeholder.com/300x200?text=Wireless+Charger'
          },
          {
            _id: '6',
            name: 'Bluetooth Speaker',
            description: 'Portable Bluetooth speaker with 12-hour battery life',
            price: 59.99,
            stock: 20,
            imageurl: 'https://via.placeholder.com/300x200?text=Bluetooth+Speaker'
          }
        ];
        console.log('Loading sample products:', sampleProducts.length);
        setProducts(sampleProducts);
        localStorage.setItem('products', JSON.stringify(sampleProducts));
      }
    }
  }, [products.length, loading, error]);

  useEffect(() => {
    filterAndSortProducts();
  }, [products, searchTerm, sortBy, filterBy]);

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const productsData = await productAPI.getAll();
      console.log('API Response:', productsData); // Debug log
      
      // Handle different response formats
      let productsArray = [];
      if (Array.isArray(productsData)) {
        productsArray = productsData;
      } else if (productsData && Array.isArray(productsData.products)) {
        productsArray = productsData.products;
      } else if (productsData && productsData.data && Array.isArray(productsData.data)) {
        productsArray = productsData.data;
      }
      
      console.log('Processed products:', productsArray); // Debug log
      setProducts(productsArray);
    } catch (err) {
      setError('Failed to load products');
      console.error('Failed to load products:', err);
      // Fallback to localStorage if API fails
      const savedProducts = JSON.parse(localStorage.getItem('products') || '[]');
      setProducts(savedProducts);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortProducts = () => {
    // Ensure products is always an array
    const productsArray = Array.isArray(products) ? products : [];
    console.log('Filtering products:', productsArray.length, 'items'); // Debug log
    let filtered = [...productsArray];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.description && product.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filter by stock
    if (filterBy === 'inStock') {
      filtered = filtered.filter(product => product.stock > 0);
    } else if (filterBy === 'outOfStock') {
      filtered = filtered.filter(product => product.stock === 0);
    }

    // Sort products
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'stock':
          return b.stock - a.stock;
        default:
          return 0;
      }
    });

    console.log('Filtered products:', filtered.length, 'items'); // Debug log
    setFilteredProducts(filtered);
    setCurrentPage(1); // Reset to first page when filtering
  };

  const handleAddToCart = async (product) => {
    if (product.stock <= 0) {
      return;
    }

    // Check if user is authenticated
    const token = localStorage.getItem('authToken');
    if (!token) {
      alert('Please sign in to add items to cart');
      navigate('/signin');
      return;
    }

    try {
      await addToCart(product);
      setAddedProduct(product);
      setShowSuccessModal(true);
    } catch (err) {
      console.error('Add to cart error:', err);
      if (err.code === 'LOGIN_REQUIRED') {
        alert('Please sign in to add items to cart');
        navigate('/signin');
      } else {
        alert('Failed to add product to cart. Please try again.');
      }
    }
  };

  // Pagination
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handlePageSizeChange = (newPageSize) => {
    setProductsPerPage(newPageSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  const goToFirstPage = () => setCurrentPage(1);
  const goToLastPage = () => setCurrentPage(totalPages);

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="loading"></div>
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="error-container">
          <Package2 size={48} />
          <h3>Error Loading Products</h3>
          <p>{error}</p>
          <button onClick={loadProducts} className="btn btn-primary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="product-listing">
        <div className="container">
          <div className="page-header">
            <div className="header-content">
              <Package2 className="header-icon" size={32} />
              <div>
                <h1>Our Products</h1>
                <p>Discover amazing products at great prices</p>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="filters-section">
            <div className="search-box">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>

            <div className="filter-controls">
              <div className="filter-group">
                <Filter size={16} />
                <select
                  value={filterBy}
                  onChange={(e) => setFilterBy(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Products</option>
                  <option value="inStock">In Stock</option>
                  <option value="outOfStock">Out of Stock</option>
                </select>
              </div>

                    <div className="sort-group">
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="sort-select"
                      >
                        <option value="name">Sort by Name</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="stock">Stock Level</option>
                      </select>
                    </div>

                    <div className="page-size-group">
                      <label>Show:</label>
                      <select
                        value={productsPerPage}
                        onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                        className="page-size-select"
                      >
                        <option value={6}>6 per page</option>
                        <option value={9}>9 per page</option>
                        <option value={12}>12 per page</option>
                        <option value={18}>18 per page</option>
                        <option value={24}>24 per page</option>
                      </select>
                    </div>
            </div>
          </div>

          {/* Products Grid */}
          {filteredProducts.length === 0 ? (
            <div className="no-products">
              <Package2 size={48} />
              <h3>No products found</h3>
              <p>Try adjusting your search or filter criteria</p>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {currentProducts.map((product) => (
                  <div key={product._id} className="product-card">
                    <div className="product-image">
                      <img src={product.imageurl || product.image} alt={product.name} />
                      {product.stock === 0 && (
                        <div className="out-of-stock-overlay">Out of Stock</div>
                      )}
                    </div>
                    
                    <div className="product-info">
                      <h3 className="product-name">
                        <Link to={`/product/${product._id}`}>{product.name}</Link>
                      </h3>
                      <p className="product-description">
                        {product.description ? product.description.substring(0, 100) + '...' : 'No description available'}
                      </p>
                      <div className="product-meta">
                        <span className="product-price">${product.price}</span>
                        <span className={`product-stock ${product.stock === 0 ? 'out-of-stock' : ''}`}>
                          {product.stock === 0 ? 'Out of Stock' : `${product.stock} in stock`}
                        </span>
                      </div>
                      <div className="product-actions">
                        <Link to={`/product/${product._id}`} className="btn btn-secondary">
                          View Details
                        </Link>
                        <button
                          onClick={() => handleAddToCart(product)}
                          disabled={product.stock === 0}
                          className="btn btn-primary add-to-cart-btn"
                        >
                          <ShoppingCart size={16} />
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <div className="pagination-info">
                    <span>
                      Showing {indexOfFirstProduct + 1}-{Math.min(indexOfLastProduct, filteredProducts.length)} of {filteredProducts.length} products
                    </span>
                  </div>
                  
                  <div className="pagination-controls">
                    <button
                      onClick={goToFirstPage}
                      disabled={currentPage === 1}
                      className="pagination-btn first-btn"
                      title="First page"
                    >
                      ««
                    </button>
                    
                    <button
                      onClick={() => paginate(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="pagination-btn prev-btn"
                    >
                      <ChevronLeft size={16} />
                      Previous
                    </button>

                    <div className="pagination-numbers">
                      {/* Show first page */}
                      {currentPage > 3 && (
                        <>
                          <button
                            onClick={() => paginate(1)}
                            className="pagination-number"
                          >
                            1
                          </button>
                          {currentPage > 4 && <span className="pagination-dots">...</span>}
                        </>
                      )}

                      {/* Show pages around current page */}
                      {[...Array(totalPages)].map((_, index) => {
                        const pageNumber = index + 1;
                        const isCurrentPage = currentPage === pageNumber;
                        const isNearCurrentPage = Math.abs(pageNumber - currentPage) <= 2;
                        
                        if (isNearCurrentPage) {
                          return (
                            <button
                              key={pageNumber}
                              onClick={() => paginate(pageNumber)}
                              className={`pagination-number ${isCurrentPage ? 'active' : ''}`}
                            >
                              {pageNumber}
                            </button>
                          );
                        }
                        return null;
                      })}

                      {/* Show last page */}
                      {currentPage < totalPages - 2 && (
                        <>
                          {currentPage < totalPages - 3 && <span className="pagination-dots">...</span>}
                          <button
                            onClick={() => paginate(totalPages)}
                            className="pagination-number"
                          >
                            {totalPages}
                          </button>
                        </>
                      )}
                    </div>

                    <button
                      onClick={() => paginate(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="pagination-btn next-btn"
                    >
                      Next
                      <ChevronRight size={16} />
                    </button>
                    
                    <button
                      onClick={goToLastPage}
                      disabled={currentPage === totalPages}
                      className="pagination-btn last-btn"
                      title="Last page"
                    >
                      »»
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

        </div>
      </div>

      {/* Success Modal */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Added to Cart!"
        message={`${addedProduct?.name} has been added to your cart successfully.`}
        type="success"
        confirmText="View Cart"
        cancelText="Continue Shopping"
        onConfirm={() => {
          setShowSuccessModal(false);
          navigate('/cart');
        }}
        onCancel={() => setShowSuccessModal(false)}
        showCancel={true}
      />
    </>
  );
};

export default ProductListing;