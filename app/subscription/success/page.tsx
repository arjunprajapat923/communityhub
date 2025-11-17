'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function SuccessPage() {
  const router = useRouter();

  useEffect(() => {
    toast.success('Subscription upgraded successfully!');
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-md p-8 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">Payment Successful</h1>
        <p className="text-muted-foreground mb-6">
          Your subscription has been activated. Enjoy the benefits of your new plan!
        </p>
        <Button onClick={() => router.push('/feed')} className="w-full">
          Back to Feed
        </Button>
      </Card>
    </div>
  );
}
