# Quick Start Guide

## One-Command Setup

### 1. Backend Setup
\`\`\`bash
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev
\`\`\`

### 2. Frontend Setup (new terminal)
\`\`\`bash
npm install
cp .env.example .env.local
# Edit .env.local with your Stripe key
npm run dev
\`\`\`

## Environment Variables Checklist

### Backend .env
- [ ] MONGODB_URI - from MongoDB Atlas
- [ ] JWT_SECRET - random 32+ char string
- [ ] STRIPE_SECRET_KEY - from Stripe dashboard
- [ ] EMAIL_USER - your Gmail
- [ ] EMAIL_PASSWORD - Gmail app password (16 chars)
- [ ] FRONTEND_URL - http://localhost:3000
- [ ] PORT - 5000

### Frontend .env.local
- [ ] NEXT_PUBLIC_API_URL - http://localhost:5000/api
- [ ] NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY - from Stripe

## URLs After Starting

| URL | Purpose |
|-----|---------|
| http://localhost:3000 | Frontend landing page |
| http://localhost:3000/register | Signup |
| http://localhost:3000/login | Login |
| http://localhost:3000/feed | Main feed |
| http://localhost:3000/subscription | Plans |
| http://localhost:3000/rewards | Points & leaderboard |
| http://localhost:3000/settings | Languages & login history |
| http://localhost:5000/api | Backend API |

## Testing Checklist

- [ ] Register new user
- [ ] Login with credentials
- [ ] Create a post
- [ ] Like a post
- [ ] Share a post
- [ ] View rewards
- [ ] View leaderboard
- [ ] Change language
- [ ] Test password reset
- [ ] Upgrade subscription

## Useful Commands

\`\`\`bash
# Backend
cd backend
npm run dev          # Start development server
npm start            # Start production server

# Frontend
npm run dev          # Start development server
npm run build        # Build for production
npm start            # Start production build
npm run lint         # Run linter

# MongoDB
mongosh              # Connect to MongoDB shell
db.users.find()      # View all users
db.posts.find()      # View all posts
\`\`\`

## Generate Test Data (Optional)

\`\`\`bash
# In MongoDB shell or Compass
use social_platform

# Create test user
db.users.insertOne({
  name: "Test User",
  email: "test@example.com",
  password: "hashed_password",
  phone: "9999999999",
  friends: [],
  points: 100,
  badges: ["bronze"],
  language: "en",
  createdAt: new Date()
})

# View created user
db.users.findOne({ email: "test@example.com" })
\`\`\`

## Troubleshooting Quick Fixes

\`\`\`bash
# Port already in use
lsof -i :5000          # Find process on port 5000
kill -9 <PID>          # Kill process

# Module not found
npm install            # Reinstall dependencies
rm -rf node_modules    # Remove and reinstall

# MongoDB connection error
ping cluster.mongodb.net    # Check MongoDB connection
# Add your IP to MongoDB Atlas whitelist

# Clear cache
npm cache clean --force

# Check Node version
node --version         # Should be 18+
npm --version          # Should be 8+
\`\`\`

## Performance Tips

1. **Production Build**
\`\`\`bash
npm run build && npm start
\`\`\`

2. **Environment Optimization**
\`\`\`bash
# Use separate test/prod databases
MONGODB_URI=mongodb+srv://...prod-database...
\`\`\`

3. **Caching**
- Stripe API responses are cached in memory
- Consider adding Redis for session caching

## Security Tips

1. Change JWT_SECRET to something unique and long
2. Never commit .env files to git
3. Use environment variables for sensitive data
4. Enable HTTPS in production
5. Implement rate limiting
6. Add input validation
7. Use CORS whitelist in production

## Next Deployment Steps

1. **Prepare for production:**
\`\`\`bash
npm run build
npm start
\`\`\`

2. **Deploy backend** (Render/Railway/Heroku)
3. **Deploy frontend** (Vercel/Netlify)
4. **Update environment variables** in production platforms
5. **Test in production**

Good luck! 🚀
