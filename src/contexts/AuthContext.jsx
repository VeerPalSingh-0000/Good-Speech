import React, { useContext, useState, useEffect, useCallback } from 'react';
import { auth, driveAuth } from '../lib/firebase';
import { 
  onAuthStateChanged, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';

const AuthContext = React.createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [driveToken, setDriveToken] = useState(() => localStorage.getItem('driveToken') || null);
  const [driveUserEmail, setDriveUserEmail] = useState(() => localStorage.getItem('driveUserEmail') || null);
  const [driveTokenExpiry, setDriveTokenExpiry] = useState(() => localStorage.getItem('driveTokenExpiry') || null);

  const signup = useCallback((email, password) => {
    return createUserWithEmailAndPassword(auth, email, password);
  }, []);

  const login = useCallback((email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  }, []);
  
  const loginWithGoogle = useCallback(() => {
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider);
  }, []);

  const getGoogleDriveToken = useCallback(async (forceSelectAccount = false) => {
    const cachedToken = localStorage.getItem('driveToken') || driveToken;
    const cachedExpiry = localStorage.getItem('driveTokenExpiry') || driveTokenExpiry;
    const savedEmail = localStorage.getItem('driveUserEmail') || driveUserEmail || driveAuth.currentUser?.email || currentUser?.email;

    // Fast path: if token is cached and not expired, return immediately without opening any popup
    if (!forceSelectAccount && cachedToken && cachedExpiry && Date.now() < parseInt(cachedExpiry, 10)) {
      return cachedToken;
    }

    const provider = new GoogleAuthProvider();
    provider.addScope('https://www.googleapis.com/auth/drive.file');

    const customParams = {};
    if (forceSelectAccount) {
      customParams.prompt = 'select_account';
    } else {
      // Providing login_hint tells Google which account to use so it does NOT ask to choose an account
      if (savedEmail) {
        customParams.login_hint = savedEmail;
      }
      // include_granted_scopes ensures previously approved Drive permission is used without re-prompting consent
      customParams.include_granted_scopes = 'true';
    }

    provider.setCustomParameters(customParams);

    // Use secondary driveAuth so primary app currentUser (X@gmail.com) is NEVER altered or logged out
    const result = await signInWithPopup(driveAuth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential?.accessToken) {
      const token = credential.accessToken;
      const email = result.user?.email || savedEmail;
      const expiry = (Date.now() + 55 * 60 * 1000).toString();

      setDriveToken(token);
      localStorage.setItem('driveToken', token);
      
      setDriveTokenExpiry(expiry);
      localStorage.setItem('driveTokenExpiry', expiry);

      if (email) {
        setDriveUserEmail(email);
        localStorage.setItem('driveUserEmail', email);
      }
      return token;
    }
    throw new Error("Could not obtain Google Drive access token.");
  }, [driveToken, driveTokenExpiry, driveUserEmail, currentUser]);

  const switchGoogleDriveAccount = useCallback(async () => {
    setDriveToken(null);
    setDriveUserEmail(null);
    setDriveTokenExpiry(null);
    localStorage.removeItem('driveToken');
    localStorage.removeItem('driveUserEmail');
    localStorage.removeItem('driveTokenExpiry');
    return await getGoogleDriveToken(true);
  }, [getGoogleDriveToken]);

  const logout = useCallback(() => {
    setDriveToken(null);
    setDriveTokenExpiry(null);
    localStorage.removeItem('driveToken');
    localStorage.removeItem('driveTokenExpiry');
    // Note: Retain driveUserEmail in localStorage so re-logging in keeps the Drive association
    return signOut(auth);
  }, []);

  const updateUserProfile = useCallback((name) => {
    if (auth.currentUser) {
      return updateProfile(auth.currentUser, {
        displayName: name,
      });
    }
    // Return a resolved promise if there's no user to avoid errors
    return Promise.resolve();
  }, []);

  const resetPassword = useCallback((email) => {
    return sendPasswordResetEmail(auth, email);
  }, []);

  const isDriveTokenValid = useCallback(() => {
    const cachedToken = localStorage.getItem('driveToken') || driveToken;
    const cachedExpiry = localStorage.getItem('driveTokenExpiry') || driveTokenExpiry;
    return !!(cachedToken && cachedExpiry && Date.now() < parseInt(cachedExpiry, 10));
  }, [driveToken, driveTokenExpiry]);

  const isDriveConnected = useCallback(() => {
    return !!(localStorage.getItem('driveUserEmail') || driveUserEmail || driveAuth.currentUser?.email);
  }, [driveUserEmail]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, user => {
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    loading,
    driveToken,
    driveUserEmail,
    signup,
    login,
    loginWithGoogle,
    getGoogleDriveToken,
    switchGoogleDriveAccount,
    isDriveTokenValid,
    isDriveConnected,
    logout,
    updateUserProfile,
    resetPassword
  };

  // Render children only after the initial auth check is complete
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

