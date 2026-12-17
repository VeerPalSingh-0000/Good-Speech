// src/pages/AuthScreen.jsx

import React, { useState, useCallback, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Eye, EyeOff, X, ArrowLeft, Loader2 } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Mascot from '../components/ui/Mascot';
import VoiceLine from '../components/ui/VoiceLine';

const AuthScreen = ({ initialMode = 'login', onBack }) => {
  const [mode, setMode] = useState(initialMode === 'signup' ? 'signup' : 'login');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formMessage, setFormMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode === 'signup' ? 'signup' : 'login');
    setFieldErrors({});
    setFormMessage('');
  }, [initialMode]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setFormMessage('');
  }, []);

  const mapAuthErrorToFields = (code) => {
    switch (code) {
      case 'auth/invalid-email':
        return { email: 'Please enter a valid email address.' };
      case 'auth/user-not-found':
        return { email: 'No account found with this email.' };
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return { password: 'Incorrect email or password.' };
      case 'auth/weak-password':
        return { password: 'Use at least 6 characters.' };
      case 'auth/email-already-in-use':
        return { email: 'This email is already registered. Try logging in.' };
      case 'auth/too-many-requests':
        return { form: 'Too many attempts. Wait a moment and try again.' };
      case 'auth/network-request-failed':
        return { form: 'Connection lost. Check your internet and try again.' };
      default:
        return { form: "Couldn't complete sign-in. Please try again." };
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!formData.email.trim()) errs.email = 'Enter your email address.';
    if (!formData.password) errs.password = 'Enter your password.';
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setLoading(true);
    setFieldErrors({});
    setFormMessage('');

    try {
      await signInWithEmailAndPassword(auth, formData.email.trim(), formData.password);
    } catch (err) {
      const mapped = mapAuthErrorToFields(err.code);
      setFieldErrors(mapped);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!formData.firstName.trim()) errs.firstName = 'Enter your first name.';
    if (!formData.lastName.trim()) errs.lastName = 'Enter your last name.';
    if (!formData.email.trim()) errs.email = 'Enter your email address.';
    if (!formData.password || formData.password.length < 6) {
      errs.password = 'Use at least 6 characters.';
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setLoading(true);
    setFieldErrors({});
    setFormMessage('');

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email.trim(),
        formData.password
      );
      const user = userCredential.user;
      const displayName = `${formData.firstName.trim()} ${formData.lastName.trim()}`;
      await updateProfile(user, { displayName });

      await setDoc(doc(db, 'users', user.uid), {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        createdAt: new Date(),
        uid: user.uid,
        displayName,
      });
    } catch (err) {
      const mapped = mapAuthErrorToFields(err.code);
      setFieldErrors(mapped);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!formData.email.trim()) {
      setFieldErrors({ email: 'Enter your email above to reset your password.' });
      return;
    }
    setLoading(true);
    setFieldErrors({});
    try {
      await sendPasswordResetEmail(auth, formData.email.trim());
      setFormMessage('Password reset link sent to your email.');
    } catch (err) {
      setFieldErrors(mapAuthErrorToFields(err.code));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setFieldErrors({});
    setFormMessage('');
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        setFieldErrors({ form: "Google sign-in didn't finish. Please try again." });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col lg:flex-row">
      {/* Left Night Plum Panel (Desktop 45%) */}
      <div className="hidden lg:flex lg:w-[45%] bg-[#14101F] text-[#F1EDFA] p-12 flex-col justify-between">
        <div className="text-[22px] font-bold font-display">SpeechGood</div>

        <div className="space-y-6 max-w-sm">
          <VoiceLine state="ready" width={220} height={36} className="!text-[#A994FF]" />
          <h2 className="text-[36px] font-bold font-display leading-[1.2]">
            Take your time.
          </h2>
          <p className="text-[16px] text-[#B3A9C9]">
            A calm space to practice Hindi and English speech at your own rhythm.
          </p>
        </div>

        <div>
          <Mascot mood="happy" size={110} />
        </div>
      </div>

      {/* Right Form Panel (55% Desktop / Full Mobile) */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 relative">
        <div className="w-full max-w-[440px] space-y-6">
          <div className="flex items-center justify-between">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                aria-label="Back to landing page"
                className="w-11 h-11 rounded-control bg-surface border border-border text-muted hover:text-text flex items-center justify-center transition cursor-pointer"
              >
                <ArrowLeft size={18} strokeWidth={1.75} />
              </button>
            ) : (
              <div />
            )}

            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Close"
                className="w-11 h-11 rounded-control bg-surface border border-border text-muted hover:text-text flex items-center justify-center transition cursor-pointer"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <h1 className="text-[28px] lg:text-[32px] font-bold font-display text-text">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="text-[15px] text-muted">
              {mode === 'login'
                ? 'Log in to pick up where you left off.'
                : 'Start your daily speech practice in under a minute.'}
            </p>
          </div>

          {fieldErrors.form && (
            <div role="alert" className="p-3.5 rounded-control bg-danger/10 border border-danger/30 text-danger text-[14px]">
              {fieldErrors.form}
            </div>
          )}

          {formMessage && (
            <div role="status" className="p-3.5 rounded-control bg-success-soft text-success text-[14px]">
              {formMessage}
            </div>
          )}

          <Button
            variant="secondary"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full"
          >
            <span>Continue with Google</span>
          </Button>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="text-[13px] text-muted">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <form onSubmit={mode === 'login' ? handleLogin : handleSignup} className="space-y-4" noValidate>
            {mode === 'signup' && (
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="First name"
                  name="firstName"
                  autoComplete="given-name"
                  value={formData.firstName}
                  onChange={handleChange}
                  error={fieldErrors.firstName}
                  placeholder="Veer"
                />
                <Input
                  label="Last name"
                  name="lastName"
                  autoComplete="family-name"
                  value={formData.lastName}
                  onChange={handleChange}
                  error={fieldErrors.lastName}
                  placeholder="Singh"
                />
              </div>
            )}

            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              error={fieldErrors.email}
              placeholder="you@example.com"
            />

            <Input
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={formData.password}
              onChange={handleChange}
              error={fieldErrors.password}
              placeholder="••••••••"
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="w-9 h-9 flex items-center justify-center text-muted hover:text-text cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              }
            />

            {mode === 'login' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-[14px] font-medium text-primary-text hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <Button type="submit" variant="primary" disabled={loading} className="w-full">
              {loading && <Loader2 size={18} className="animate-spin" />}
              <span>{mode === 'login' ? 'Log in' : 'Create account'}</span>
            </Button>
          </form>

          <p className="text-center text-[15px] text-muted">
            {mode === 'login' ? (
              <>
                New here?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setFieldErrors({});
                    setFormMessage('');
                  }}
                  className="font-semibold text-primary-text hover:underline cursor-pointer"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setFieldErrors({});
                    setFormMessage('');
                  }}
                  className="font-semibold text-primary-text hover:underline cursor-pointer"
                >
                  Log in
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
