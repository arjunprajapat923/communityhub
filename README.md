# ConnectHub - Social Media Platform

A full-stack MERN application with real-time social features, subscription management, reward system, and multi-language support.

## Features

### 1. Public Feed & Post Management
- Create posts with images and videos
- Smart posting limits based on friend count:
  - 0 friends: Cannot post
  - 1-10 friends: 2 posts per day
  - 10+ friends: Unlimited posts
- Like, comment, and share posts
- Earn points for engagement

### 2. Authentication & Password Reset
- User registration and login with JWT
- Password reset via OTP (email-based)
- One OTP request per day
- Device tracking on login

### 3. Subscription System
- Three-tier pricing: Free, Bronze (₹300/month), Gold (₹1000/month)
- Stripe payment integration
- Payment window: 10 AM - 1 PM IST only
- Automatic plan activation

### 4. Reward System
- Points for engagement (likes, comments, shares)
- Badge system (Bronze: 50pts, Silver: 100pts, Gold: 200pts)
- Point transfers between friends (min 10pts, keep min 10pts)
- Global leaderboard

### 5. Multi-Language Support
- 6 languages: English, Spanish, Hindi, Portuguese, French, Chinese
- Email verification on language switch
- OTP verification for language changes

### 6. Login Tracking
- Track browser, OS, device type, and IP address
- Last 10 login records
- Access time restrictions (10 AM - 1 PM IST)
- Security monitoring

## Tech Stack

### Frontend
- **Framework**: Next.js 16 with App Router
- **UI**: shadcn/ui + Tailwind CSS
- **State Management**: React hooks + localStorage
- **HTTP Client**: Axios
- **Payment**: Stripe.js
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js with Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT
- **Password**: bcryptjs
- **Email**: Nodemailer
- **Payment**: Stripe API
- **Device Parsing**: ua-parser-js

## Installation

### Prerequisites
- Node.js 18+
- MongoDB (Atlas or local)
- Stripe account for payment processing
- Gmail account (with app password for emails)

### Backend Setup

1. **Clone and navigate to backend**
\`\`\`bash
cd backend
npm install
\`\`\`

2. **Create `.env` file**
\`\`\`env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/social_platform
JWT_SECRET=your_super_secret_key_here
STRIPE_SECRET_KEY=sk_test_your_key
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
FRONTEND_URL=http://localhost:3000
PORT=5000
\`\`\`

3. **Start backend server**
\`\`\`bash
npm run dev
# Server runs on http://localhost:5000
\`\`\`

### Frontend Setup

1. **Install dependencies**
\`\`\`bash
npm install
\`\`\`

2. **Create `.env.local` file**
\`\`\`env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
\`\`\`

3. **Start frontend development server**
\`\`\`bash
npm run dev
# App runs on http://localhost:3000
\`\`\`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `POST /api/auth/forgot-password` - Request password reset OTP
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/reset-password` - Reset password

### Posts
- `POST /api/posts` - Create post
- `GET /api/posts` - Get all posts
- `POST /api/posts/:postId/like` - Like post
- `POST /api/posts/:postId/share` - Share post
- `POST /api/posts/:postId/comment` - Comment on post
- `GET /api/posts/today-count` - Get daily post count

### Friends
- `POST /api/friends/add` - Add friend
- `GET /api/friends/list` - Get friends list

### Rewards
- `GET /api/rewards/list` - Get reward history
- `POST /api/rewards/transfer` - Transfer points
- `GET /api/rewards/leaderboard` - Get top users
- `POST /api/rewards/check-badges` - Check and update badges

### Subscription
- `POST /api/subscription/create-checkout` - Create Stripe session
- `POST /api/subscription/webhook` - Handle Stripe webhook

### User
- `GET /api/user/profile` - Get user profile
- `GET /api/user/login-history` - Get login history
- `POST /api/user/language` - Update language preference

## Database Schema

### User
- name, email, password, phone
- friends, friendRequests
- subscription (plan, stripeId, active)
- points, badges
- language, timestamps

### Post
- author (ref: User)
- content, mediaUrl, mediaType
- likes (array of user IDs)
- comments (user, text, createdAt)
- shares count
- timestamps

### Reward
- user (ref: User)
- points, reason
- relatedPost (ref: Post)
- timestamp

### LoginHistory
- user (ref: User)
- browser, os, ip, device
- timestamp

### PasswordReset
- user (ref: User)
- otp, expiresAt
- attempts, createdAt (TTL: 1 hour)

### PointTransfer
- from (ref: User), to (ref: User)
- points
- timestamp

## Environment Variables

### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL` - Backend API URL
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - Stripe public key

### Backend (.env)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret for JWT signing
- `STRIPE_SECRET_KEY` - Stripe secret key
- `EMAIL_USER` - Gmail address
- `EMAIL_PASSWORD` - Gmail app password
- `FRONTEND_URL` - Frontend application URL
- `PORT` - Server port (default: 5000)

## Getting Started

1. **Register** at `/register`
2. **Login** at `/login`
3. **Complete setup** by going to `/settings` to choose language
4. **Create posts** at `/feed` based on your friend count
5. **Earn rewards** by engaging with posts
6. **Upgrade plan** at `/subscription`
7. **Transfer points** at `/rewards`

## Access Restrictions

- Users can only access the app between **10 AM - 1 PM IST**
- Outside this window, login attempts will be blocked
- Password reset OTP valid for 10 minutes
- Password reset can be requested once per day

## Security Features

- JWT authentication (7-day expiration)
- Bcrypt password hashing
- Device tracking on login
- OTP verification for sensitive operations
- Stripe webhook validation
- Row-level access control

## Deployment

### Frontend (Vercel)
1. Push code to GitHub
2. Connect GitHub repo to Vercel
3. Set environment variables
4. Deploy automatically on push

### Backend (Render, Railway, or Heroku)
1. Push backend folder to GitHub
2. Connect to deployment platform
3. Set environment variables
4. Deploy and get API URL
5. Update FRONTEND_URL in backend

## Troubleshooting

### MongoDB Connection Issues
- Check connection string format
- Ensure IP address is whitelisted in MongoDB Atlas
- Verify database name is correct

### Email Not Sending
- Enable "Less secure app access" in Gmail
- Use app-specific password (2FA enabled)
- Check EMAIL_USER and EMAIL_PASSWORD

### Stripe Payment Fails
- Verify Stripe keys in .env
- Ensure payment window is 10 AM - 1 PM IST
- Test with Stripe test card: 4242 4242 4242 4242

### CORS Issues
- Backend CORS is configured for http://localhost:3000
- Update in production with actual frontend URL

## License

MIT License - Feel free to use this project

## Support

For issues or questions, please create an issue on GitHub.
