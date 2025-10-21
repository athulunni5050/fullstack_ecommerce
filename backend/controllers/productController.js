const Product = require('../models/Product');

exports.createProduct = async (req, res) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json(product);
    } catch (err) {
        console.error("Error creating product:", err.message);

        res.status(500).json({
            message: "Failed to create product",
            error: err.message,
        });
    }
};

exports.getProducts = async (req, res) => {
    try {
        const { offset = 0, limit = 10 } = req.query;

        const skip = parseInt(offset, 10);
        const lim = parseInt(limit, 10);

        const products = await Product.find()
            .skip(skip)
            .limit(lim);

        res.json({
            offset: skip,
            limit: lim,
            count: products.length,
            products,
            data: products
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(product);
    } catch (err) {
        console.error("Error fetching product:", err.message);
        res.status(500).json({
            message: "Failed to fetch product",
            error: err.message,
        });
    }
};

exports.updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(product);
    } catch (err) {
        console.error("Error updating product:", err.message);
        res.status(500).json({
            message: "Failed to update product",
            error: err.message,
        });
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(204).end();
    } catch (err) {
        console.error("Error deleting product:", err.message);
        res.status(500).json({
            message: "Failed to delete product",
            error: err.message,
        });
    }
};

