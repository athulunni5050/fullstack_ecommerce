# 🛒 E-Commerce Full Stack Application



### Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **MongoDB** (v4.4 or higher) - [Download here](https://www.mongodb.com/try/download/community)

### 📋 Installation Steps

#### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd ecommerce
```

#### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

**Configure Environment Variables:**
Edit the `.env` file with your settings:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your-super-secret-jwt-key-here
```

**Start MongoDB:**
```bash
# On Windows (if installed as service)
net start MongoDB

# On macOS (if installed via Homebrew)
brew services start mongodb-community

# On Linux
sudo systemctl start mongod
```

**Start the Backend Server:**
```bash
npm start
```
The backend will run on `http://localhost:5000`

#### 3. Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd react

# Install dependencies
npm install

# Start the development server
npm start
```
The frontend will run on `http://localhost:3000`

#### 4. Access the Application

Open your browser and navigate to:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **API Documentation:** http://localhost:5000/api-docs (Swagger)


## 📁 Project Structure

```
ecommerce/
├── backend/                 # Node.js/Express API
│   ├── controllers/         # Route controllers
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── middleware/         # Authentication middleware
│   ├── config/             # Database configuration
│   ├── swagger/            # API documentation
│   ├── app.js              # Express app setup
│   └── package.json        # Backend dependencies
├── react/                  # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React Context (Auth, Cart)
│   │   ├── utils/          # API utilities
│   │   └── App.js          # Main app component
│   └── package.json        # Frontend dependencies
└── README.md               # This file
```



### Backend Scripts
```bash
cd backend
npm start          # Start production server
npm run dev        # Start development server with nodemon
npm test           # Run tests
```

### Frontend Scripts
```bash
cd react
npm start          # Start development server
npm build          # Build for production
npm test           # Run tests
npm eject          # Eject from Create React App
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/validate` - Validate JWT token

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (protected)
- `PUT /api/products/:id` - Update product (protected)
- `DELETE /api/products/:id` - Delete product (protected)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update` - Update cart item quantity
- `DELETE /api/cart/remove` - Remove item from cart

### Checkout
- `POST /api/checkout` - Process checkout (protected)

## 🗄️ Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed)
}
```

### Product Model
```javascript
{
  name: String,
  description: String,
  price: Number,
  stock: Number,
  imageurl: String
}
```

### Cart Model
```javascript
{
  userId: ObjectId (ref: User),
  items: [{
    productId: ObjectId (ref: Product),
    quantity: Number
  }]
}
```

## 🎨 Key Features Explained

### Authentication Flow
1. User signs up/logs in
2. JWT token is generated and stored in localStorage
3. Token is sent with each API request
4. Protected routes check for valid token

### Shopping Cart Flow
1. Add items to cart (stored in database)
2. Update quantities or remove items
3. Proceed to checkout
4. Stock is deducted from products
5. Cart is cleared after successful checkout

### Modal System
- **Success Modals** - Confirm successful actions
- **Confirmation Modals** - Ask before destructive actions
- **Error Handling** - Show user-friendly error messages




```


```

**Dependencies Issues:**
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```



## 🔧 Environment Configuration

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your-super-secret-jwt-key-here
NODE_ENV=development
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 📦 Production Deployment

### Backend Deployment
1. Set `NODE_ENV=production`
2. Use a production MongoDB instance
3. Set secure JWT secret
4. Deploy to platforms like Heroku, Railway, or DigitalOcean

### Frontend Deployment
1. Run `npm run build`
2. Deploy the `build` folder to Netlify, Vercel, or AWS S3

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request







