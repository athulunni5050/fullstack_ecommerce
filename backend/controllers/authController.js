const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (userId) => jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '1d' });

exports.signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const user = await User.create({ name, email, password });

        const token = generateToken(user._id);

        res.status(201).json({ token : token , user: user});
    } catch (err) {
        console.error("Error during signup:", err.message);

        res.status(500).json({
            message: "Failed to create user",
            error: err.message,
        });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = generateToken(user._id);

        res.status(200).json({ token : token , user: user});
    } catch (err) {
        console.error("Error during login:", err.message);

        res.status(500).json({
            message: "Failed to login",
            error: err.message,
        });
    }
};

