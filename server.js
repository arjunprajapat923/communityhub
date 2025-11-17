const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/social-platform')
  .then(() => console.log('[v0] MongoDB connected'))
  .catch(err => console.log('[v0] MongoDB error:', err));

// ============ SCHEMAS ============

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  phone: String,
  friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  points: { type: Number, default: 0 },
  badges: [String],
  subscription: {
    plan: { type: String, enum: ['free', 'bronze', 'gold'], default: 'free' },
    expiryDate: Date,
    stripeCustomerId: String
  },
  language: { type: String, default: 'en' },
  createdAt: { type: Date, default: Date.now }
});

const postSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  content: String,
  imageUrl: String,
  videoUrl: String,
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  shares: Number,
  createdAt: { type: Date, default: Date.now }
});

const rewardSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  points: Number,
  type: String,
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

const loginHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  browser: String,
  os: String,
  ipAddress: String,
  deviceType: String,
  loginTime: { type: Date, default: Date.now }
});

const passwordResetSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  otp: String,
  createdAt: { type: Date, default: Date.now, expires: 900 }
});

const User = mongoose.model('User', userSchema);
const Post = mongoose.model('Post', postSchema);
const Reward = mongoose.model('Reward', rewardSchema);
const LoginHistory = mongoose.model('LoginHistory', loginHistorySchema);
const PasswordReset = mongoose.model('PasswordReset', passwordResetSchema);

// ============ MIDDLEWARE ============

const auth = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.userId = decoded.userId;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Time-based access check (10 AM - 1 PM IST)
const checkAccessTime = (req, res, next) => {
  const now = new Date();
  const istTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const hours = istTime.getHours();
  
  if (hours < 10 || hours >= 13) {
    return res.status(403).json({ error: 'Access only allowed between 10 AM - 1 PM IST' });
  }
  next();
};

// ============ AUTH ROUTES ============

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const hashedPassword = await bcryptjs.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword, phone });
    await user.save();
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'your-secret-key');
    res.json({ token, user: { id: user._id, name, email, language: 'en' } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', checkAccessTime, async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'User not found' });
    const isMatch = await bcryptjs.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid password' });
    
    const loginHistory = new LoginHistory({
      userId: user._id,
      browser: req.headers['user-agent'],
      os: 'Web',
      ipAddress: req.ip,
      deviceType: 'Web'
    });
    await loginHistory.save();
    
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'your-secret-key');
    res.json({ token, user: { id: user._id, name: user.name, email, language: user.language, points: user.points } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const otp = Math.random().toString().slice(2, 8);
    const reset = new PasswordReset({ userId: user._id, otp });
    await reset.save();
    
    console.log('[v0] OTP for', email, ':', otp);
    res.json({ message: 'OTP sent to email' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({ email });
    const reset = await PasswordReset.findOne({ userId: user._id, otp });
    if (!reset) return res.status(401).json({ error: 'Invalid OTP' });
    
    const hashedPassword = await bcryptjs.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();
    await PasswordReset.deleteOne({ _id: reset._id });
    res.json({ message: 'Password reset' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/user/profile', auth, checkAccessTime, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/user/login-history', auth, checkAccessTime, async (req, res) => {
  try {
    const history = await LoginHistory.find({ userId: req.userId }).sort({ loginTime: -1 }).limit(10);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/user/language', auth, async (req, res) => {
  try {
    const { language } = req.body;
    const user = await User.findByIdAndUpdate(
      req.userId,
      { language },
      { new: true }
    );
    res.json({ language: user.language });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ START SERVER ============

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[v0] Server running on port ${PORT}`);
});
