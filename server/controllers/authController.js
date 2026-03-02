const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

exports.register = async (req, res) => {
    try {
        const { username, email, password, role } = req.body;
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({ username, email, password: hashedPassword, role: role || 'user' });
        await user.save();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        if (user.role === 'admin') {
            const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
            user.verificationCode = await bcrypt.hash(verificationCode, 10);
            user.verificationCodeExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
            await user.save();

            const message = `Your admin verification code is: ${verificationCode}`;
            try {
                await sendEmail({ email: user.email, subject: 'Admin Verification Code', message });
                return res.status(200).json({ message: 'Verification code sent to email', requireVerification: true, email: user.email });
            } catch (error) {
                user.verificationCode = undefined;
                user.verificationCodeExpires = undefined;
                await user.save();
                return res.status(500).json({ message: 'Email could not be sent' });
            }
        }

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
        res.status(200).json({ token, user: { id: user._id, username: user.username, role: user.role } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.verifyCode = async (req, res) => {
    try {
        const { email, code } = req.body;
        const user = await User.findOne({ email, verificationCodeExpires: { $gt: Date.now() } });
        if (!user) return res.status(400).json({ message: 'Invalid or expired code or user not found' });

        const isMatch = await bcrypt.compare(code, user.verificationCode);
        if (!isMatch) return res.status(400).json({ message: 'Invalid verification code' });

        user.verificationCode = undefined;
        user.verificationCodeExpires = undefined;
        await user.save();

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
        res.status(200).json({ token, user: { id: user._id, username: user.username, role: user.role } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
