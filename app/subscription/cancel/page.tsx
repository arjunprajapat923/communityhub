'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { XCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function CancelPage() {
  const router = useRouter();

  useEffect(() => {
    toast.error('Payment cancelled');
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-md p-8 text-center">
        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">Payment Cancelled</h1>
        <p className="text-muted-foreground mb-6">
          Your payment was cancelled. You can retry anytime or contact support.
        </p>
        <div className="flex gap-3">
          <Button onClick={() => router.push('/subscription')} className="flex-1">
            Try Again
          </Button>
          <Button variant="outline" onClick={() => router.push('/feed')} className="flex-1">
            Back to Feed
          </Button>
        </div>
      </Card>
    </div>
  );
}
