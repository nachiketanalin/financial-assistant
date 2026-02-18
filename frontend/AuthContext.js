// AuthContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';

// Create the context
const AuthContext = createContext();

// Create a provider component
export const AuthProvider = ({ children }) => {
  const [uid, setUid] = useState(null);
  const [bid, setBid] = useState(null);

  // Optionally load from AsyncStorage if needed
  // useEffect(() => {
    // Example: Load from localStorage or AsyncStorage
    // const loadStoredData = async () => {
    //   const storedUid = localStorage.getItem('uid');
    //   const storedBid = localStorage.getItem('bid');
    //   if (storedUid) setUid(storedUid);
    //   if (storedBid) setBid(storedBid);
    // };
    // loadStoredData();
  // }, []);

  return (
    <AuthContext.Provider value={{ uid, setUid, bid, setBid }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook for easy use
export const useAuth = () => useContext(AuthContext);
