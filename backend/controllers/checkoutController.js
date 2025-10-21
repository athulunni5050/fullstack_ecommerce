const Cart = require('../models/Cart');
const Product = require('../models/Product');

exports.checkout = async (req, res) => {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart || cart.items.length === 0) return res.status(400).json({ message: 'Cart is empty' });

    // Check stock
    for (const item of cart.items) {
        const product = await Product.findById(item.productId);
        if (!product || product.stock < item.quantity) {
            return res.status(400).json({ message: `Insufficient stock for ${product?.name}` });
        }
    }

    // Deduct stock
    for (const item of cart.items) {
        await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } });
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    res.json({ message: 'Checkout successful' });
};
