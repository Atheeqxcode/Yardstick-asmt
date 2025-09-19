"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './Login.module.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isSignUp) {
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }

      // Call the register API
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      if (res.ok) {
        // Automatically sign in after successful registration
        const loginRes = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        if (loginRes.ok) {
          const { token } = await loginRes.json();
          localStorage.setItem('token', token);
          router.push('/dashboard');
        } else {
          setError('Registration succeeded, but login failed. Please try logging in.');
        }
      } else {
        const data = await res.json();
        setError(data.error || 'Registration failed');
      }
      return;
    }

    // Sign In logic
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (res.ok) {
      const { token } = await res.json();
      localStorage.setItem('token', token);
      router.push('/dashboard');
    } else {
      setError('Invalid credentials');
    }
  };

  const toggleAuthMode = (mode: boolean) => {
    setIsSignUp(mode);
    setError('');
  };

  return (
    <div className={styles.container}>
      <div className={styles.authContainer}>
        <div className={styles.toggleContainer}>
          <div className={`${styles.slider} ${isSignUp ? styles.sliderRight : ''}`}></div>
          <div 
            className={`${styles.toggleButton} ${!isSignUp ? styles.activeToggle : ''}`} 
            onClick={() => toggleAuthMode(false)}
          >
            Sign In
          </div>
          <div 
            className={`${styles.toggleButton} ${isSignUp ? styles.activeToggle : ''}`} 
            onClick={() => toggleAuthMode(true)}
          >
            Sign Up
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className={styles.form}>
          <h1>{isSignUp ? 'Create Account' : 'Welcome Back'}</h1>
          {error && <p className={styles.error}>{error}</p>}
          
          {isSignUp && (
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required={isSignUp}
            />
          )}
          
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          
          {isSignUp && (
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required={isSignUp}
            />
          )}
          
          <button type="submit">
            {isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}