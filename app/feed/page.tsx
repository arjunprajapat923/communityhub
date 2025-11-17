'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { postAPI } from '@/lib/api';
import { toast } from 'sonner';
import { Heart, Share2, MessageCircle, Settings } from 'lucide-react';

export default function FeedPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [postCount, setPostCount] = useState(0);
  const [maxPosts, setMaxPosts] = useState(1);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(storedUser));
    fetchPosts();
    checkPostingLimit();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await postAPI.getPosts();
      setPosts(res.data);
    } catch (err) {
      toast.error('Failed to load posts');
    }
  };

  const checkPostingLimit = async () => {
    try {
      const res = await postAPI.getPostCount();
      setPostCount(res.data.count);
      setMaxPosts(res.data.maxPosts);
    } catch (err) {
      console.error('Error checking posting limit:', err);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (maxPosts === 0 || (maxPosts !== -1 && postCount >= maxPosts)) {
      toast.error(`Daily posting limit reached. You can post ${maxPosts} time(s) per day`);
      return;
    }
    if (!content.trim()) {
      toast.error('Post content cannot be empty');
      return;
    }

    setLoading(true);
    try {
      await postAPI.createPost({ userId: user._id, content, mediaUrl: imageUrl, mediaType: 'image' });
      toast.success('Post created successfully');
      setContent('');
      setImageUrl('');
      setPostCount(postCount + 1);
      fetchPosts();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId: string) => {
    try {
      await postAPI.likePost(postId);
      fetchPosts();
    } catch (err) {
      toast.error('Failed to like post');
    }
  };

  const handleShare = async (postId: string) => {
    try {
      await postAPI.sharePost(postId);
      fetchPosts();
    } catch (err) {
      toast.error('Failed to share post');
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Public Feed</h1>
          <div className="flex gap-2">
            <Link href="/rewards">
              <Button variant="outline" size="sm">Rewards</Button>
            </Link>
            <Link href="/subscription">
              <Button variant="outline" size="sm">Plans</Button>
            </Link>
            <Link href="/settings">
              <Button variant="outline" size="sm"><Settings className="w-4 h-4" /></Button>
            </Link>
            <Button variant="outline" onClick={() => { localStorage.clear(); router.push('/login'); }} size="sm">
              Logout
            </Button>
          </div>
        </div>

        {/* Create Post Card */}
        <Card className="p-6 mb-6">
          <form onSubmit={handleCreatePost}>
            <div className="mb-4">
              <p className="text-sm text-muted-foreground mb-2">
                Posts today: {postCount}/{maxPosts === -1 ? '∞' : maxPosts}
              </p>
              <Textarea
                placeholder="What's on your mind?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="mb-4"
                disabled={maxPosts === 0 || (maxPosts !== -1 && postCount >= maxPosts)}
              />
              <Input
                type="text"
                placeholder="Image URL (optional)"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="mb-4"
              />
            </div>
            <Button disabled={loading || (maxPosts !== -1 && postCount >= maxPosts)} className="w-full">
              {loading ? 'Posting...' : 'Create Post'}
            </Button>
          </form>
        </Card>

        {/* Posts */}
        <div className="space-y-4">
          {posts.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No posts yet. Be the first to post!</p>
          ) : (
            posts.map((post: any) => (
              <Card key={post._id} className="p-6">
                <p className="font-semibold mb-2">{post.author?.name || 'Anonymous'}</p>
                <p className="text-sm text-muted-foreground mb-4">{new Date(post.createdAt).toLocaleDateString()}</p>
                <p className="text-foreground mb-4">{post.content}</p>
                {post.mediaUrl && <img src={post.mediaUrl || "/placeholder.svg"} alt="Post" className="w-full rounded mb-4 max-h-64 object-cover" />}
                <div className="flex gap-4 text-muted-foreground">
                  <button onClick={() => handleLike(post._id)} className="flex items-center gap-1 hover:text-primary cursor-pointer">
                    <Heart size={18} className={post.likes?.some((id: string) => id === user._id) ? 'fill-red-500 text-red-500' : ''} /> {post.likes?.length || 0}
                  </button>
                  <button className="flex items-center gap-1 hover:text-primary cursor-pointer">
                    <MessageCircle size={18} /> {post.comments?.length || 0}
                  </button>
                  <button onClick={() => handleShare(post._id)} className="flex items-center gap-1 hover:text-primary cursor-pointer">
                    <Share2 size={18} /> {post.shares || 0}
                  </button>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
