'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      router.push('/feed');
    }
  }, [router]);

  return (
    <main className="min-h-screen bg-linear-to-br from-primary to-secondary flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">ConnectHub</h1>
          <p className="text-lg text-white/80">Connect with friends through posts, videos, and earn rewards</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 text-white">
            <h3 className="text-xl font-semibold mb-3">Share Your Story</h3>
            <p className="text-white/80">Post images and videos, connect with friends, and build your community</p>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 text-white">
            <h3 className="text-xl font-semibold mb-3">Earn Rewards</h3>
            <p className="text-white/80">Get points for engagement and transfer them to friends</p>
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <Link href="/login">
            <Button size="lg" variant="outline" className="text-base">
              Login
            </Button>
          </Link>
          <Link href="/register">
            <Button size="lg" className="bg-accent text-accent-foreground text-base hover:bg-accent/90">
              Get Started
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
