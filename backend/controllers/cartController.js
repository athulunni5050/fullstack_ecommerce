const Cart = require('../models/Cart');
const Product = require('../models/Product');

exports.viewCart = async (req, res) => {
    const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
    if (!cart) return res.json({ items: [], total: 0 });

    const total = cart.items.reduce((sum, item) =>
        sum + item.productId.price * item.quantity, 0
    );
    res.json({ items: cart.items, total });
};

exports.addToCart = async (req, res) => {
    const { productId, quantity } = req.body;
    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
        cart = new Cart({ userId: req.user._id, items: [] });
    }

    const existingItem = cart.items.find(i => i.productId.toString() === productId);
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.items.push({ productId, quantity });
    }

    await cart.save();
    res.json(cart);
};

exports.updateCartItem = async (req, res) => {
    const { productId, quantity } = req.body;
    const cart = await Cart.findOne({ userId: req.user._id });
    const item = cart.items.find(i => i.productId.toString() === productId);
    if (item) {
        item.quantity = quantity;
        await cart.save();
        res.json(cart);
    } else {
        res.status(404).json({ message: 'Item not in cart' });
    }
};

exports.removeCartItem = async (req, res) => {
    const { productId } = req.body;
    const cart = await Cart.findOneAndUpdate(
        { userId: req.user._id },
        { $pull: { items: { productId } } },
        { new: true }
    );
    res.json(cart);
};
