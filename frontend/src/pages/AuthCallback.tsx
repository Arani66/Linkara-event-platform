import { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

type User = {
  id: number;
  email: string;
  isAdmin?: boolean;
  role?: string;
  is_approved?: boolean;
};

type AuthResponse = {
  success: boolean;
  data: {
    user: User;
    token: string;
  };
  error?: string;
};

function redirectForUser(user: User) {
  const normalizedRole = (user.role || '').toLowerCase();
  const isApproved = user.is_approved !== false;

  if (user.isAdmin || normalizedRole === 'platform_admin' || normalizedRole === 'admin') {
    window.location.href = '/admin';
    return;
  }

  if (normalizedRole === 'community_admin' && isApproved) {
    window.location.href = '/communityadmin/home';
    return;
  }

  if (normalizedRole === 'sponsor' && isApproved) {
    window.location.href = '/sponsor/proposals';
    return;
  }

  if ((normalizedRole === 'volunteer' || normalizedRole === 'user') && isApproved) {
    window.location.href = '/user/home';
    return;
  }

  window.location.href = '/';
}

export default function AuthCallback() {
  const [message, setMessage] = useState('Finishing Google sign in...');

  useEffect(() => {
    const run = async () => {
      try {
        if (!isSupabaseConfigured || !supabase) {
          throw new Error('Supabase is not configured in frontend environment variables.');
        }

        const authClient = supabase.auth as unknown as {
          getSession?: () => Promise<{
            data: { session: { access_token: string } | null }
            error: { message: string } | null
          }>
          session?: () => { access_token?: string } | null
        };

        const sessionResult = authClient.getSession ? await authClient.getSession() : null;
        if (sessionResult?.error) throw new Error(sessionResult.error.message);

        const accessToken = sessionResult?.data?.session?.access_token || authClient.session?.()?.access_token;
        if (!accessToken) {
          throw new Error('No Supabase access token found after OAuth callback.');
        }

        const res = await fetch('/api/auth/oauth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ access_token: accessToken }),
        });

        const response = (await res.json()) as AuthResponse;
        if (!res.ok || !response?.data?.token || !response?.data?.user) {
          throw new Error(response?.error || 'Failed to complete Google sign in');
        }

        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));

        redirectForUser(response.data.user);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Google sign in failed';
        setMessage(msg);
      }
    };

    run();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-xl border border-gray-200 p-6 text-center">
        <h1 className="text-xl font-semibold mb-2">Auth Callback</h1>
        <p className="text-sm text-gray-600">{message}</p>
      </div>
    </div>
  );
}
