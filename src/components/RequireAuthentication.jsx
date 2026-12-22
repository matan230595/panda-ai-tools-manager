import React from 'react';
import { useAuth } from '@/lib/AuthContext';

export default function RequireAuthentication({ children }) {
  const { isAuthenticated, navigateToLogin } = useAuth();

  if (isAuthenticated) return children;

  return (
    <main className="min-h-[70vh] grid place-items-center px-4" dir="rtl">
      <section className="w-full max-w-md rounded-2xl border bg-background p-6 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-foreground">נדרשת התחברות</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          המסך הזה מכיל מידע אישי. יש להתחבר לחשבון כדי להמשיך.
        </p>
        <button
          type="button"
          onClick={navigateToLogin}
          className="mt-6 min-h-11 w-full rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground hover:opacity-90"
        >
          התחברות מאובטחת
        </button>
      </section>
    </main>
  );
}
