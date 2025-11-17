# Deployment Checklist

## Pre-Deployment Verification

### Frontend Ready?
- [ ] All pages load without errors
- [ ] All links work correctly
- [ ] Environment variables set correctly
- [ ] No console errors in browser
- [ ] Responsive design works on mobile
- [ ] All forms validate input
- [ ] Error messages display properly

### Backend Ready?
- [ ] All routes tested with Postman/Thunder Client
- [ ] MongoDB connection stable
- [ ] Email sending works
- [ ] Stripe payment works
- [ ] JWT authentication works
- [ ] No console errors
- [ ] All dependencies installed

### Database Ready?
- [ ] MongoDB cluster created
- [ ] Network whitelist configured
- [ ] Database user credentials set
- [ ] Collection indexes created
- [ ] TTL index on PasswordReset (expires in 1 hour)

### Payment Ready?
- [ ] Stripe account created
- [ ] API keys copied correctly
- [ ] Test payments work
- [ ] Webhook configured (if needed)
- [ ] Currency set to INR

### Email Ready?
- [ ] Gmail account with 2FA enabled
- [ ] App password generated
- [ ] Email testing successful
- [ ] OTP delivery verified

---

## Deployment Steps

### 1. Frontend Deployment (Vercel)

\`\`\`bash
# Step 1: Prepare code
git add .
git commit -m "Ready for production"
git push origin main

# Step 2: Go to vercel.com
# Login with GitHub
# Select your repository
# Configure project settings

# Step 3: Environment variables
# Add in Vercel dashboard:
NEXT_PUBLIC_API_URL=https://your-backend-url/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx

# Step 4: Deploy
# Vercel auto-deploys on git push
\`\`\`

### 2. Backend Deployment (Render)

\`\`\`bash
# Step 1: Prepare repository
cd backend
git init
git add .
git commit -m "Backend ready for production"

# Step 2: Push to GitHub
git remote add origin https://github.com/you/backend-repo
git push -u origin main

# Step 3: Go to render.com
# Create account
# Create New > Web Service
# Connect GitHub repository

# Step 4: Configure
# Build Command: npm install
# Start Command: npm start
# Environment Variables:
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/social_platform
JWT_SECRET=your_production_secret_key
STRIPE_SECRET_KEY=sk_live_xxxxx
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
FRONTEND_URL=https://your-vercel-domain.com
PORT=5000

# Step 5: Deploy
# Render auto-deploys on git push
\`\`\`

### 3. Database Migration

\`\`\`bash
# Backup development database
mongodump --uri "mongodb+srv://user:pass@cluster.mongodb.net/social_platform" \
          --out ./backup

# Verify production database
mongosh "mongodb+srv://user:pass@cluster.mongodb.net/social_platform"

# Create indexes in production
db.users.createIndex({ email: 1 })
db.posts.createIndex({ author: 1 })
db.passwordResets.createIndex({ createdAt: 1 }, { expireAfterSeconds: 3600 })
db.loginHistory.createIndex({ user: 1 })
\`\`\`

---

## Production Configuration

### Backend Environment Variables
\`\`\`env
# Production should use:
NODE_ENV=production
MONGODB_URI=mongodb+srv://produser:prodpass@cluster.mongodb.net/social_platform_prod
JWT_SECRET=generate_new_secret_for_production
STRIPE_SECRET_KEY=sk_live_your_production_key
EMAIL_USER=production_email@gmail.com
EMAIL_PASSWORD=production_app_password
FRONTEND_URL=https://connecthub.vercel.app
PORT=5000
\`\`\`

### Frontend Environment Variables
\`\`\`env
NEXT_PUBLIC_API_URL=https://connecthub-api.render.com/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_your_production_key
\`\`\`

---

## Post-Deployment Testing

### Access & Authentication
- [ ] Register new user on production
- [ ] Login works
- [ ] JWT tokens valid
- [ ] Logout clears session
- [ ] Protected routes work
- [ ] 401 errors on invalid token

### Posts & Feed
- [ ] Create post works
- [ ] Like/share/comment works
- [ ] Post limit enforced
- [ ] Images load correctly
- [ ] Feed loads all posts

### Payments
- [ ] Stripe checkout works
- [ ] Payment processing works
- [ ] Success page shows
- [ ] Plan upgrade recorded
- [ ] Webhook receives updates

### Email
- [ ] Password reset OTP sent
- [ ] OTP validity verified
- [ ] Password reset works
- [ ] No email delays

### Language & Settings
- [ ] Language change works
- [ ] Login history displays
- [ ] All 6 languages work
- [ ] Time restrictions enforced

### Rewards
- [ ] Points earned on engagement
- [ ] Badges awarded correctly
- [ ] Leaderboard updates
- [ ] Point transfer works
- [ ] Minimum requirements enforced

---

## Monitoring & Maintenance

### Uptime Monitoring
- [ ] Set up monitoring (UptimeRobot/Pingdom)
- [ ] Alerts configured
- [ ] Response time acceptable

### Error Tracking
- [ ] Sentry configured (optional)
- [ ] Error logs accessible
- [ ] Performance metrics available

### Database Maintenance
- [ ] Backup schedule set
- [ ] Restore tested
- [ ] Collection sizes monitored
- [ ] Indexes optimized

### Security
- [ ] SSL/HTTPS enforced
- [ ] Rate limiting enabled
- [ ] Input validation working
- [ ] CORS properly configured
- [ ] API keys secure

---

## Performance Optimization

### Frontend
\`\`\`bash
# Build size check
npm run build
# Should be < 500KB

# Core Web Vitals check
# Lighthouse score should be > 90
\`\`\`

### Backend
\`\`\`bash
# Database indexes
db.users.getIndexes()
db.posts.getIndexes()
db.posts.stats()

# Query optimization
db.posts.find().explain("executionStats")
\`\`\`

### Caching
- [ ] CDN configured (Vercel auto-handles)
- [ ] API response caching set
- [ ] Static assets cached (1 year)
- [ ] Dynamic content cached (1 hour)

---

## Rollback Plan

If something goes wrong in production:

\`\`\`bash
### Frontend Rollback (Vercel)
# Click deployment in Vercel
# Select previous version
# Click "Redeploy"

### Backend Rollback (Render)
# In Render dashboard:
# Select service
# Click "Deployments"
# Select previous version
# Click "Redeploy"

### Database Rollback
mongorestore --uri "mongodb+srv://user:pass@cluster.mongodb.net/social_platform" \
             --dir ./backup
\`\`\`

---

## Cost Estimation

| Service | Price | Notes |
|---------|-------|-------|
| Vercel | Free/Pro | Free tier sufficient for MVP |
| Render | $7-12/mo | Free tier with limited resources |
| MongoDB Atlas | Free | 512MB storage, auto-scaling |
| Stripe | 2.9% + $0.30 | Per transaction |
| Gmail | Free | With app password |
| **Total** | **$7-12/mo** | + payment processing |

---

## Launch Announcement

1. Test in production thoroughly
2. Create launch post/email
3. Share on social media
4. Request feedback from users
5. Monitor logs for errors
6. Be ready to support issues

---

## Continuous Improvement

### Week 1 Post-Launch
- [ ] Fix critical bugs
- [ ] Monitor error logs
- [ ] Gather user feedback
- [ ] Optimize slow queries

### Month 1
- [ ] Implement analytics
- [ ] Add user engagement metrics
- [ ] Plan feature additions
- [ ] Security audit

### Ongoing
- [ ] Regular backups
- [ ] Security updates
- [ ] Performance optimization
- [ ] Feature requests

---

## Support Resources

- [Vercel Docs](https://vercel.com/docs)
- [Render Docs](https://render.com/docs)
- [MongoDB Atlas Docs](https://docs.atlas.mongodb.com)
- [Stripe Docs](https://stripe.com/docs)
- [Next.js Production Checklist](https://nextjs.org/docs/deployment)

---

**Ready to launch? Follow the steps above! 🚀**
