// Environment Configuration Template
// Copy this file to .env and update the values

module.exports = {
  // Database Configuration
  MONGO_URI: 'mongodb://localhost:27017/ecommerce',
  
  // JWT Configuration
  JWT_SECRET: 'your_super_secret_jwt_key_here_change_this_in_production',
  
  // Server Configuration
  PORT: 5000,
  
  // Environment
  NODE_ENV: 'development'
};
