
import { useEffect, useState } from "react";
import {
  getRecentlyPlayed,
  clearHistory,
} from "../api/history.api";

import SongCard from "../components/SongCard";
import YouTubePlayer from "../components/YoutubePlayer";

import video2 from "../assets/videos/121799-724719792_small.mp4";

import { Play, Clock3, Sparkles, Trash2 } from "lucide-react";

const RecentlyPlayed = () => {
  const [history, setHistory] = useState([]);
  const [selectedYouTubeSong, setSelectedYouTubeSong] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await getRecentlyPlayed();
        setHistory(res.data.data.history || []);
      } catch (error) {
        console.error("Recently Played Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const handleClear = async () => {
    try {
      await clearHistory();
      setHistory([]);
    } catch (error) {
      console.error("Clear History Error:", error);
    }
  };

  return (
    <main className="recently-played-page cinematic-page">

      {/* SCENE 02 BACKGROUND */}
      <div className="cinematic-background">
        <video
          className="cinematic-video active"
          src={video2}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />

        <div className="cinematic-overlay" />
        <div className="cinematic-vignette" />
      </div>

      {/* PAGE CONTENT */}
      <div className="cinematic-page-content">

        {/* HERO */}
        <section className="cinematic-page-hero">
          <div className="cinematic-eyebrow">
            <span className="live-indicator" />
            
            <span className="universe-tag">
            ✦ YOUR PERSONAL UNIVERSE ✦
            </span>
          </div>

          <h1>
            Every sound
            <br />
            <span className="cinematic-highlight">
              leaves a memory.
            </span>
          </h1>

          <p className="cinematic-description">
            Revisit the songs, artists and moments
            that made your journey unforgettable.
          </p>

          <div className="cinematic-hero-footer">
            <div>
              <Clock3 size={17} />
              <span>YOUR LISTENING JOURNEY</span>
            </div>

            <span>
              {history.length} TRACKS
            </span>
          </div>
        </section>

        {/* HISTORY SECTION */}
        <section className="cinematic-history-section">

          <div className="cinematic-section-heading">
            <div>
              <span className="cinematic-section-kicker">
                YOUR SOUNDTRACK
              </span>

              <h2>Recently played</h2>
            </div>

            {history.length > 0 && (
              <button
                className="cinematic-clear-button"
                onClick={handleClear}
              >
                <Trash2 size={16} />
                Clear History
              </button>
            )}
          </div>

          {loading ? (
            <p className="cinematic-empty-state">
              Loading your listening history...
            </p>
          ) : history.length === 0 ? (
            <div className="cinematic-empty-state">
              <div className="cinematic-empty-icon">
                <Play size={28} />
              </div>

              <h3>Your universe is waiting.</h3>

              <p>
                Start listening and your musical journey
                will appear here.
              </p>
            </div>
          ) : (
            <div className="cinematic-history-grid">
              {history.map((entry) => {

                if (entry.song) {
                  return (
                    <SongCard
                      key={entry._id}
                      song={entry.song}
                    />
                  );
                }

                if (entry.youtubeVideoId) {
                  const youtubeSong = {
                    videoId: entry.youtubeVideoId,
                    title: entry.youtubeTitle,
                    channel: entry.youtubeChannel,
                    thumbnail: entry.youtubeThumbnail,
                  };

                  return (
                    <div
                      key={entry._id}
                      className="song-card"
                      onClick={() =>
                        setSelectedYouTubeSong(youtubeSong)
                      }
                    >
                      <img
                        src={entry.youtubeThumbnail}
                        alt={entry.youtubeTitle}
                      />

                      <p>{entry.youtubeTitle}</p>
                      <p>{entry.youtubeChannel}</p>
                    </div>
                  );
                }

                return null;
              })}
            </div>
          )}
        </section>

      </div>

      {/* YOUTUBE PLAYER */}
      {selectedYouTubeSong && (
        <YouTubePlayer song={selectedYouTubeSong} />
      )}

    </main>
  );
};

export default RecentlyPlayed;
