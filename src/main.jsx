
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase.js";

import Login from "./pages/Login.jsx";
import Home from "./pages/Home.jsx";
import Browser from "./pages/Browser.jsx";
import Chat from "./pages/Chat.jsx";

import "./styles.css";

function LoadingScreen() {
  return (
    <div className="nexora-loading">
      <div className="loading-logo">N</div>
      <h2>NEXORA</h2>
      <p>THE NEXT LEVEL OF INTELLIGENCE</p>
      <div className="loading-line" />
    </div>
  );
}

function ProtectedPage({ children, user, loading }) {
  if (loading) return <LoadingScreen />;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setUser(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            loading
              ? <LoadingScreen />
              : user
                ? <Navigate to="/" replace />
                : <Login />
          }
        />

        <Route
          path="/"
          element={
            <ProtectedPage user={user} loading={loading}>
              <Home />
            </ProtectedPage>
          }
        />

        <Route
          path="/browser"
          element={
            <ProtectedPage user={user} loading={loading}>
              <Browser />
            </ProtectedPage>
          }
        />

        <Route
          path="/chat"
          element={
            <ProtectedPage user={user} loading={loading}>
              <Chat />
            </ProtectedPage>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
