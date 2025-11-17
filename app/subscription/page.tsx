'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { subscriptionAPI } from '@/lib/api';
import { toast } from 'sonner';
import { Check } from 'lucide-react';
// import { loadStripe } from '@stripe/js';
import { loadStripe } from '@stripe/stripe-js';


export default function SubscriptionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [currentPlan, setCurrentPlan] = useState('free');
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }
    const userData = JSON.parse(storedUser);
    setUser(userData);
    setCurrentPlan(userData.subscription?.plan || 'free');
  }, []);

  const plans = [
    {
      name: 'free',
      displayName: 'Free',
      price: 0,
      period: 'Forever',
      features: [
        'Post 1 time per day (with 1 friend)',
        'Post 2 times per day (with 2-10 friends)',
        'Post unlimited times (with 10+ friends)',
        'Comment on posts',
        'Like posts'
      ]
    },
    {
      name: 'bronze',
      displayName: 'Bronze',
      price: 300,
      period: '/month',
      features: [
        'Post 10 questions per day',
        'Unlimited comments',
        'Access to moderation queue',
        'Priority support',
        'Bronze badge'
      ]
    },
    {
      name: 'gold',
      displayName: 'Gold',
      price: 1000,
      period: '/month',
      features: [
        'Post unlimited questions',
        'Unlimited comments',
        'Full moderation access',
        'Premium support',
        'Gold badge',
        'Custom profile'
      ]
    }
  ];

  const handleUpgrade = async (plan: string) => {
    if (plan === 'free' || plan === currentPlan) {
      toast.error('Invalid upgrade option');
      return;
    }

    setLoading(true);
    try {
      const res = await subscriptionAPI.createPayment(plan);
      const stripe = await loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');
      if (!stripe) throw new Error('Stripe not initialized');
      
      // Redirect to Stripe checkout
      const { error } = await stripe.redirectToCheckout({
        sessionId: res.data.sessionId
      });
      
      if (error) {
        toast.error(error.message || 'Payment failed');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to process payment');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Subscription Plans</h1>
          <Link href="/feed">
            <Button variant="outline">Back to Feed</Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan, idx) => (
            <Card key={idx} className={`p-6 relative ${plan.name === currentPlan ? 'ring-2 ring-primary' : ''}`}>
              {plan.name === currentPlan && (
                <span className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded text-sm font-semibold">
                  Current Plan
                </span>
              )}
              
              <h2 className="text-2xl font-bold mb-2">{plan.displayName}</h2>
              <div className="mb-4">
                <span className="text-3xl font-bold">₹{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>

              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                disabled={loading || plan.name === currentPlan}
                onClick={() => handleUpgrade(plan.name)}
                className="w-full"
                variant={plan.name === currentPlan ? 'outline' : 'default'}
              >
                {plan.name === currentPlan ? 'Current Plan' : `Upgrade to ${plan.displayName}`}
              </Button>
            </Card>
          ))}
        </div>

        {/* Payment Info */}
        <Card className="mt-8 p-6 bg-muted">
          <h3 className="font-semibold mb-3">Payment Information</h3>
          <ul className="text-sm space-y-2 text-muted-foreground">
            <li>• Bronze: ₹300/month - 10 questions per day</li>
            <li>• Gold: ₹1000/month - Unlimited questions</li>
            <li>• Payments processed through Stripe</li>
            <li>• Payment window: 10 AM to 1 PM IST only</li>
            <li>• If payment fails, retry during the allowed time window</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
