import { FormEvent, useState } from 'react';
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const LoginGate = () => {
  const { login, isLoggingIn, error } = useAuth();
  const [passphrase, setPassphrase] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!passphrase.trim()) {
      setLocalError('Please enter the invitation password.');
      return;
    }
    setLocalError(null);
    try {
      await login(passphrase.trim());
      setPassphrase('');
    } catch {
      setLocalError('Access denied. Double-check the passphrase.');
    }
  };

  const helperText = localError ?? error;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-app-dark px-4 py-20 text-foreground dark:bg-app-dark">
      <div className="w-full max-w-md space-y-6 rounded-3xl border border-white/10 bg-card/80 p-8 text-center shadow-panel dark:bg-background/70">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.5em] text-muted-foreground">Private Studio</p>
          <h1 className="text-2xl font-semibold">Enter Access Code</h1>
          <p className="text-sm text-muted-foreground">
            This workspace is invite-only. Enter the shared passphrase to continue.
          </p>
        </div>
        <form className="space-y-5 text-left" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label htmlFor="access-pass" className="text-sm font-medium text-muted-foreground">
              Access password
            </label>
            <Input
              id="access-pass"
              type="password"
              autoComplete="off"
              value={passphrase}
              onChange={(event) => setPassphrase(event.target.value)}
              placeholder="••••••••"
            />
          </div>
          {helperText && <p className="text-sm text-destructive">{helperText}</p>}
          <Button
            type="submit"
            className="w-full"
            disabled={isLoggingIn || !passphrase.trim().length}
          >
            {isLoggingIn ? 'Checking access…' : 'Unlock studio'}
          </Button>
        </form>
        <p className="text-xs text-muted-foreground">
          Access lasts for the configured session window. Closing the tab will remember your token until it expires.
        </p>
      </div>
    </div>
  );
};

export default LoginGate;
