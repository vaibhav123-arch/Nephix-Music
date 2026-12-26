
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import PlayerBar from "./components/PlayerBar";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import { usePlayer } from "./context/usePlayer";

import Login from "./pages/Login";
import Home from "./pages/Home";
import AlbumDetail from "./pages/AlbumDetail";
import ArtistDetail from "./pages/ArtistDetail";
import Search from "./pages/Search";
import RecentlyPlayed from "./pages/RecentlyPlayed";

import YouTubePlayer from "./components/YoutubePlayer";
import Intro from "./components/Intro";

function App() {
  const { user, loading } = useAuth();
  const { youtubeSong } = usePlayer();
  const location = useLocation();

  if (loading) {
    return <p style={{ padding: "2rem" }}>Loading...</p>;
  }

  const showAppLayout =
    user &&
    location.pathname !== "/login" &&
    location.pathname !== "/intro";

  return (
    <>
      {showAppLayout && <Navbar />}

      <Routes>
        {/* Main entry: Intro for logged-out users, Home for logged-in users */}
        <Route
          path="/"
          element={
            user ? (
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            ) : (
              <Navigate to="/intro" replace />
            )
          }
        />

        {/* Original galaxy intro */}
        <Route
          path="/intro"
          element={
            user ? <Navigate to="/" replace /> : <Intro />
          }
        />

        {/* Login after intro */}
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <Login />
            )
          }
        />

        {/* Home alias for existing links */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />

        <Route
          path="/albums/:id"
          element={
            <ProtectedRoute>
              <AlbumDetail />
            </ProtectedRoute>
          }
        />

        <Route
          path="/artists/:id"
          element={
            <ProtectedRoute>
              <ArtistDetail />
            </ProtectedRoute>
          }
        />

        <Route
          path="/search"
          element={
            <ProtectedRoute>
              <Search />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recently-played"
          element={
            <ProtectedRoute>
              <RecentlyPlayed />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {showAppLayout && <PlayerBar alwaysVisible />}

      {showAppLayout && youtubeSong && (
        <YouTubePlayer song={youtubeSong} />
      )}
    </>
  );
}

export default App;
