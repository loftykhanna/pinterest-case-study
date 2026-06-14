'use client';

import { Button, Input } from '@pins/ui-components/server';
import { useState } from 'react';
import { loginUser, getPostLoginUrl } from '../services/login.service';
import styles from './LoginForm.module.css';

export function LoginForm() {
  const [email, setEmail] = useState('demo@pins.com');
  const [password, setPassword] = useState('demo123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await loginUser(email, password);
      window.location.href = `${getPostLoginUrl()}/search`;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h1 className={styles.title}>Welcome to Pinspire</h1>
      <p className={styles.subtitle}>
        Discover and create beautiful pins
      </p>

      <Input
        label="Email"
        type="email"
        name="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="demo@pins.com"
        required
      />

      <Input
        label="Password"
        type="password"
        name="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="demo123"
        required
      />

      {error && <p className={styles.error}>{error}</p>}

      <Button type="submit" fullWidth disabled={loading}>
        {loading ? 'Signing in...' : 'Sign in'}
      </Button>

      <p className={styles.demo}>
        Demo: <code>demo@pins.com</code> / <code>demo123</code>
      </p>
    </form>
  );
}
