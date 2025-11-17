# Complete Setup Guide for ConnectHub

## Step 1: MongoDB Setup

### Option A: MongoDB Atlas (Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new project
4. Create a cluster (select Free tier)
5. Add database user (username: admin, generate password)
6. Get connection string and replace in .env

### Option B: Local MongoDB
\`\`\`bash
# Install MongoDB Community Edition
# Start MongoDB
mongod
# Connection string: mongodb://localhost:27017/social_platform
\`\`\`

## Step 2: Stripe Setup

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Create account or sign in
3. Get API keys from Developers > API Keys
4. Copy `pk_test_*` to `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
5. Copy `sk_test_*` to `STRIPE_SECRET_KEY`

## Step 3: Gmail Setup (for OTP emails)

1. Enable 2-Factor Authentication on your Gmail account
2. Go to [Google Account Security](https://myaccount.google.com/security)
3. Create App Password:
   - Select "Mail" and "Windows Computer"
   - Google generates 16-character password
4. Copy this password to `EMAIL_PASSWORD` in backend/.env
5. Set `EMAIL_USER` to your Gmail address

## Step 4: Backend Installation

\`\`\`bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file with values from above steps
cat > .env << 'EOF'
MONGODB_URI=mongodb+srv://admin:password@cluster.mongodb.net/social_platform
JWT_SECRET=your_super_secret_key_here_min_32_chars
STRIPE_SECRET_KEY=sk_test_your_key
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_16_char_app_password
FRONTEND_URL=http://localhost:3000
PORT=5000
EOF

# Start server
npm run dev

# Expected output:
# Connected to MongoDB
# Server running on port 5000
\`\`\`

## Step 5: Frontend Installation

\`\`\`bash
# In root directory
npm install

# Create .env.local file
cat > .env.local << 'EOF'
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
EOF

# Start frontend
npm run dev

# Open http://localhost:3000 in browser
\`\`\`

## Step 6: Test the Application

### Test User Signup
1. Go to http://localhost:3000
2. Click "Get Started"
3. Fill in: name, email, password, phone
4. Should redirect to /feed after signup

### Test Login
1. Go to http://localhost:3000
2. Click "Login"
3. Use the email and password from signup
4. Should show public feed

### Test Post Creation
1. After login, you should see post creation form
2. Add some text and optional image URL
3. Click "Create Post"
4. Post appears in feed

### Test Password Reset
1. Go to /forgot-password
2. Enter email
3. Check your email for OTP
4. Enter OTP and new password
5. Login with new password

### Test Subscription
1. Go to /subscription
2. See three plans: Free, Bronze, Gold
3. Click "Upgrade to Bronze"
4. Use Stripe test card: 4242 4242 4242 4242
5. Any future date and CVC
6. Should see success page

### Test Rewards
1. Like/share/comment on posts
2. Go to /rewards
3. See points increase
4. Transfer points to friends (if any)
5. View global leaderboard

### Test Settings
1. Go to /settings
2. Change language
3. See login history
4. View access time restrictions

## Connecting Multiple Frontend Tabs

To test friend connections:
1. Open two browser tabs
2. Register User A in tab 1
3. Register User B in tab 2
4. In backend, manually update User A's friends array to include User B's ID
5. Or implement friend request system first

**Or use MongoDB Compass:**
\`\`\`bash
# Install MongoDB Compass
# Connect to your MongoDB
# Find users collection
# Manually add friend IDs to friends array
\`\`\`

## Common Issues & Solutions

### Issue: "Cannot POST /api/auth/register"
**Solution:** Backend not running. Run `npm run dev` in backend folder.

### Issue: "Cannot find module 'mongoose'"
**Solution:** Run `npm install` in backend folder.

### Issue: "Invalid connection string"
**Solution:** Check MONGODB_URI format:
- Correct: `mongodb+srv://user:pass@cluster.mongodb.net/dbname`
- Wrong: `mongodb://cluster.mongodb.net`

### Issue: "Email not received"
**Solution:**
- Gmail app password not set correctly
- Check backend logs for email errors
- Verify EMAIL_USER matches Gmail address

### Issue: "Stripe payment fails"
**Solution:**
- Verify API keys are correct
- Use test card: 4242 4242 4242 4242
- Check server is running

### Issue: "Cannot access after 1 PM"
**Solution:** This is intentional. Access is limited to 10 AM - 1 PM IST. You can modify this in `backend/server.js` by removing/updating the time check.

## Production Deployment

### Frontend to Vercel
\`\`\`bash
# Push to GitHub
git push origin main

# In Vercel dashboard:
# 1. Connect GitHub repo
# 2. Set environment variables:
#    - NEXT_PUBLIC_API_URL=your_backend_url
#    - NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_*
# 3. Deploy
\`\`\`

### Backend to Render
\`\`\`bash
# 1. Push backend to GitHub (or create new repo)
# 2. Go to render.com
# 3. Create New > Web Service
# 4. Connect GitHub
# 5. Set environment variables
# 6. Get backend URL
# 7. Update NEXT_PUBLIC_API_URL in frontend
\`\`\`

## Next Steps

1. Add friend request system
2. Implement real-time notifications
3. Add image upload to Cloudinary/AWS S3
4. Add video streaming capabilities
5. Implement messaging system
6. Add profile customization
7. Create moderation dashboard
8. Add analytics dashboard

## Support & Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [MongoDB Documentation](https://docs.mongodb.com)
- [Stripe Documentation](https://stripe.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui Components](https://ui.shadcn.com)
