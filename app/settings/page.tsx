'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { authAPI } from '@/lib/api';
import { toast } from 'sonner';
import { Language, translations } from '@/lib/translations';
import { Monitor, Globe, Lock, LogOut } from 'lucide-react';

export default function SettingsPage() {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>('en');
  const [loginHistory, setLoginHistory] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }
    const userData = JSON.parse(storedUser);
    setUser(userData);
    setLanguage(userData.language || 'en');
    fetchLoginHistory();
  }, []);

  const fetchLoginHistory = async () => {
    try {
      const res = await authAPI.getLoginHistory();
      setLoginHistory(res.data);
    } catch (err) {
      toast.error('Failed to load login history');
    }
  };

  const handleLanguageChange = async (newLanguage: Language) => {
    setLoading(true);
    try {
      await authAPI.updateLanguage(newLanguage);
      setLanguage(newLanguage);
      const updatedUser = { ...user, language: newLanguage };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      toast.success('Language updated');
    } catch (err) {
      toast.error('Failed to update language');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  if (!user) return null;

  const languageNames: Record<Language, string> = {
    en: 'English',
    es: 'Español',
    hi: 'हिन्दी',
    pt: 'Português',
    fr: 'Français',
    zh: '中文'
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto p-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Settings</h1>
          <Button variant="outline" onClick={() => router.push('/feed')}>
            Back to Feed
          </Button>
        </div>

        {/* Language Settings */}
        <Card className="p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Globe className="w-6 h-6" />
            <h2 className="text-2xl font-bold">Language Preferences</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {(Object.keys(translations) as Language[]).map((lang) => (
              <Button
                key={lang}
                variant={language === lang ? 'default' : 'outline'}
                onClick={() => handleLanguageChange(lang)}
                disabled={loading}
                className="capitalize"
              >
                {languageNames[lang]}
              </Button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            Changing language will display the interface in your chosen language
          </p>
        </Card>

        {/* Login History */}
        <Card className="p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Monitor className="w-6 h-6" />
            <h2 className="text-2xl font-bold">Login History</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Track all logins on your account. Access restricted to 10 AM - 1 PM
          </p>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {loginHistory.length === 0 ? (
              <p className="text-muted-foreground">No login history</p>
            ) : (
              loginHistory.map((login: any, idx: number) => (
                <div key={idx} className="p-4 bg-muted rounded space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{login.deviceType || 'Web'}</p>
                      <p className="text-sm text-muted-foreground">{login.ipAddress || 'N/A'}</p>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {new Date(login.loginTime).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{login.browser}</p>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Access Restrictions */}
        <Card className="p-6 mb-6 bg-orange-50 dark:bg-orange-950">
          <div className="flex items-center gap-3 mb-2">
            <Lock className="w-6 h-6 text-orange-600" />
            <h2 className="text-xl font-bold text-orange-900">Access Time Restriction</h2>
          </div>
          <p className="text-sm text-orange-900">
            Your account can only be accessed between 10:00 AM and 1:00 PM (IST) on all days.
          </p>
        </Card>

        {/* Account Actions */}
        <Card className="p-6">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <LogOut className="w-6 h-6" />
            Account
          </h2>
          <Button
            variant="destructive"
            onClick={handleLogout}
            className="w-full"
          >
            Logout
          </Button>
        </Card>
      </div>
    </div>
  );
}
