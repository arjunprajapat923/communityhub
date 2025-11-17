'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { rewardAPI, authAPI, friendAPI } from '@/lib/api';
import { toast } from 'sonner';
import { Star, Award, TrendingUp } from 'lucide-react';

export default function RewardsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [rewards, setRewards] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [transferUserId, setTransferUserId] = useState('');
  const [transferPoints, setTransferPoints] = useState('');
  const [tab, setTab] = useState<'rewards' | 'transfer' | 'leaderboard'>('rewards');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }
    const userData = JSON.parse(storedUser);
    setUser(userData);
    fetchRewards();
    fetchLeaderboard();
    fetchFriends();
  }, []);

  const fetchRewards = async () => {
    try {
      const res = await rewardAPI.getRewards();
      setRewards(res.data);
    } catch (err) {
      console.error('Failed to load rewards');
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await rewardAPI.getLeaderboard();
      setLeaderboard(res.data);
    } catch (err) {
      console.error('Failed to load leaderboard');
    }
  };

  const fetchFriends = async () => {
    try {
      const res = await friendAPI.getFriends();
      setFriends(res.data);
    } catch (err) {
      console.error('Failed to load friends');
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferUserId || !transferPoints) {
      toast.error('Please fill all fields');
      return;
    }
    setLoading(true);
    try {
      await rewardAPI.transferPoints({
        fromId: user._id,
        toId: transferUserId,
        points: parseInt(transferPoints)
      });
      toast.success('Points transferred successfully');
      const updatedUser = await authAPI.getProfile();
      setUser(updatedUser.data);
      setTransferUserId('');
      setTransferPoints('');
      fetchRewards();
      fetchLeaderboard();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Rewards & Points</h1>
          <Link href="/feed">
            <Button variant="outline">Back to Feed</Button>
          </Link>
        </div>

        {/* Points Display */}
        <Card className="p-6 mb-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <div className="flex items-center gap-4">
            <Star className="w-12 h-12" />
            <div>
              <p className="text-white/80">Total Points</p>
              <p className="text-4xl font-bold">{user.points || 0}</p>
            </div>
          </div>
          {user.badges && user.badges.length > 0 && (
            <div className="mt-4">
              <p className="text-white/80 mb-2">Badges:</p>
              <div className="flex gap-2">
                {user.badges.map((badge: string) => (
                  <span key={badge} className="bg-white/20 px-3 py-1 rounded-full text-sm font-semibold capitalize">
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {['rewards', 'transfer', 'leaderboard'].map((t) => (
            <Button
              key={t}
              variant={tab === t ? 'default' : 'outline'}
              onClick={() => setTab(t as any)}
              className="capitalize"
            >
              {t}
            </Button>
          ))}
        </div>

        {/* Rewards Tab */}
        {tab === 'rewards' && (
          <div className="space-y-4">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Reward History</h2>
              {rewards.length === 0 ? (
                <p className="text-muted-foreground">No rewards yet. Start engaging with posts!</p>
              ) : (
                <div className="space-y-3">
                  {rewards.map((reward: any) => (
                    <div key={reward._id} className="flex justify-between items-center p-3 bg-muted rounded">
                      <div>
                        <p className="font-semibold capitalize">{reward.reason}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(reward.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <p className="text-lg font-bold text-green-500">+{reward.points}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Transfer Tab */}
        {tab === 'transfer' && (
          <Card className="p-6 space-y-4">
            <h2 className="text-2xl font-bold">Transfer Points</h2>
            <p className="text-sm text-muted-foreground">
              Transfer points to your friends. Minimum transfer: 10 points. You must keep at least 10 points.
            </p>
            <form onSubmit={handleTransfer} className="space-y-4">
              <div>
                <Label>Select Friend</Label>
                <select
                  value={transferUserId}
                  onChange={(e) => setTransferUserId(e.target.value)}
                  className="w-full p-2 border rounded bg-background"
                >
                  <option value="">Choose a friend</option>
                  {friends.map((friend: any) => (
                    <option key={friend._id} value={friend._id}>
                      {friend.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="points">Points to Transfer</Label>
                <Input
                  id="points"
                  type="number"
                  value={transferPoints}
                  onChange={(e) => setTransferPoints(e.target.value)}
                  placeholder="Enter points"
                  min="10"
                />
              </div>
              <Button disabled={loading} className="w-full">
                {loading ? 'Transferring...' : 'Transfer Points'}
              </Button>
            </form>
          </Card>
        )}

        {/* Leaderboard Tab */}
        {tab === 'leaderboard' && (
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="w-6 h-6" />
              Global Leaderboard
            </h2>
            <div className="space-y-2">
              {leaderboard.map((entry: any, idx: number) => (
                <div key={entry._id} className="flex justify-between items-center p-4 bg-muted rounded">
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-lg w-8">#{idx + 1}</span>
                    <div>
                      <p className="font-semibold">{entry.name}</p>
                      {entry.badges && entry.badges.length > 0 && (
                        <div className="flex gap-1">
                          {entry.badges.map((badge: string) => (
                            <Award key={badge} size={14} className="text-yellow-500" />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-lg font-bold text-blue-500">{entry.points} pts</p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
