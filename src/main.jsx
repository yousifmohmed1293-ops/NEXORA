
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import {
  onAuthStateChanged,
  signOut
} from "firebase/auth";

import { auth } from "./firebase.js";
import { AuthProvider } from "./AuthContext.jsx";

import Login from "./pages/Login.jsx";
import Home from "./pages/Home.jsx";
import Browser from "./pages/Browser.jsx";
import Chat from "./pages/Chat.jsx";
import Points from "./pages/Points.jsx";
import Admin from "./pages/Admin.jsx";

import { createUserProfile } from "./services/profileService.js";

import "./styles.css";

const OWNER_UID = "XrgnvBSxhxSxYdMVE4implc2Iee2";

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

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      setProfileError("Firebase is not configured.");
      return;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        setUser(currentUser);
        setProfileError("");

        if (!currentUser) {
          setLoading(false);
          return;
        }

        setLoading(true);

        try {
          await createUserProfile();
        } catch (error) {
          console.error("Profile setup error:", error);

          setProfileError(
            "تعذر تجهيز حسابك. حاول تسجيل الخروج والدخول مرة أخرى."
          );
        } finally {
          setLoading(false);
        }
      }
    );

    return unsubscribe;
  }, []);

  if (profileError) {
    return (
      <div className="nexora-loading">
        <h2>NEXORA</h2>
        <p>{profileError}</p>

        <button onClick={() => auth && signOut(auth)}>
          تسجيل الخروج
        </button>
      </div>
    );
  }

  function protectedPage(page) {
    if (loading) return <LoadingScreen />;
    if (!user) return <Navigate to="/login" replace />;

    return page;
  }

  function ownerPage(page) {
    if (loading) return <LoadingScreen />;
    if (!user) return <Navigate to="/login" replace />;

    if (user.uid !== OWNER_UID) {
      return <Navigate to="/" replace />;
    }

    return page;
  }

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
          element={protectedPage(<Home />)}
        />

        <Route
          path="/browser"
          element={protectedPage(<Browser />)}
        />

        <Route
          path="/chat"
          element={protectedPage(<Chat />)}
        />

        <Route
          path="/points"
          element={protectedPage(<Points />)}
        />

        <Route
          path="/admin"
          element={ownerPage(<Admin />)}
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
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
