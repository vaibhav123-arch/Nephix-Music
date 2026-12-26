
import { useEffect, useState } from "react";
import { usePlayer } from "../context/usePlayer";

import video1 from "../assets/videos/215697_small.mp4";
import { getAllSongs } from "../api/song.api";
import { searchYouTube } from "../api/youtube.api";

import {
  Play,
  Sparkles,
  Headphones,
  Music2,
  ArrowDown,
  AudioWaveform,
  LoaderCircle,
} from "lucide-react";

const genres = [
  "All Frequencies",
  "Electronic",
  "Ambient",
  "Classical",
  "Hip-Hop",
  "Rock",
  "Jazz",
  "Cinematic",
];

const Home = () => {
  const { play, playYouTube } = usePlayer();

  const [songs, setSongs] = useState([]);
  const [activeGenre, setActiveGenre] = useState("All Frequencies");

  const [youtubeSongs, setYoutubeSongs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [nextPageToken, setNextPageToken] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getAllSongs()
      .then((res) => {
        setSongs(res.data.data.songs || []);
      })
      .catch((err) => console.log("SONGS ERROR:", err));
  }, []);

  const scrollToGenres = () => {
    document
      .getElementById("music-discovery")
      ?.scrollIntoView({ behavior: "smooth" });
  };

 
const handleGenreClick = async (genre) => {
  setActiveGenre(genre);
  setLoading(true);
  setError("");
  setYoutubeSongs([]);
  setNextPageToken(null);

  const query =
    genre === "All Frequencies"
      ? "popular music mix"
      : `${genre} music mix`;

  try {
    const res = await searchYouTube(query);

    setYoutubeSongs(res.data.data.songs || []);
    setNextPageToken(res.data.data.nextPageToken || null);
  } catch (err) {
    setError("Unable to load songs. Please try again.");
  } finally {
    setLoading(false);
  }
};


const handleNextTracks = async () => {
  if (!nextPageToken || loading) return;

  setLoading(true);
  setError("");

  const query =
    activeGenre === "All Frequencies"
      ? "popular music mix"
      : `${activeGenre} music mix`;

  try {
    const res = await searchYouTube(query, nextPageToken);

    setYoutubeSongs(res.data.data.songs || []);
    setNextPageToken(res.data.data.nextPageToken || null);
  } catch (err) {
    setError("Unable to load the next songs. Please try again.");
  } finally {
    setLoading(false);
  }
};



  return (
    <main className="home-page cinematic-home">
      <div className="cinematic-background">
        <video
          className="cinematic-video active"
          src={video1}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />

        <div className="cinematic-overlay" />
        <div className="cinematic-vignette" />
      </div>

      <section className="cinematic-hero">
        <div className="cinematic-hero-content">
         <div className="cinematic-eyebrow">
  <span className="live-indicator" />
  <AudioWaveform size={16} />
  <span>NEPHIX MUSIC — BEYOND THE ORDINARY</span>
</div>

          <h1>
            Music is
            <br />
            <span className="cinematic-highlight">
              another universe.
            </span>
          </h1>

          <p className="cinematic-description">
            Discover sounds beyond boundaries.
            Explore every genre, every emotion,
            every world of music.
          </p>

          <div className="cinematic-actions">
            <button
              className="cinematic-primary-button"
              onClick={() => songs.length > 0 && play(songs[0]._id)}
              disabled={songs.length === 0}
            >
              <Play size={18} fill="currentColor" />
              Start Listening
            </button>

            <button
              className="cinematic-secondary-button"
              onClick={scrollToGenres}
            >
              Explore Music
              <ArrowDown size={17} />
            </button>
          </div>

          <div className="cinematic-hero-footer">
            <div>
              <Headphones size={17} />
              <span>YOUR WORLD. YOUR SOUND.</span>
            </div>

            <span className="cinematic-scene-number">
              SCENE 01 / 04
            </span>
          </div>
        </div>

        <div className="cinematic-orbit">
          <div className="cinematic-orbit-ring" />

          <div className="cinematic-orbit-inner">
            <Music2 size={42} strokeWidth={1.2} />
          </div>

          <span className="orbit-label orbit-label-top">
            FEEL
          </span>

          <span className="orbit-label orbit-label-bottom">
            THE SOUND
          </span>
        </div>

        <div
          className="cinematic-discovery-panel"
          id="music-discovery"
        >
          <div className="discovery-panel-heading">
            <div>
              <span className="discovery-kicker">
                <AudioWaveform size={15} />
                EXPLORE THE SOUND
              </span>

              <h2>
                Find your <span>frequency.</span>
              </h2>

              <p>
                Different genres. Different worlds.
                One place to discover them all.
              </p>
            </div>

            <span className="discovery-index">
              01 — 08
            </span>
          </div>

          <div className="cinematic-genre-list">
            {genres.map((genre, index) => (
              <button
                key={genre}
                className={`cinematic-genre-card ${
                  activeGenre === genre ? "selected" : ""
                }`}
                onClick={() => handleGenreClick(genre)}
              >
                <span className="genre-card-number">
                  0{index + 1}
                </span>

                <span className="genre-card-name">
                  {genre}
                </span>

                <span className="genre-card-arrow">
                  ↗
                </span>
              </button>
            ))}
          </div>

          {/* YOUTUBE RESULTS */}

          <div className="cinematic-results">
            {loading && (
              <div className="cinematic-loading">
                <LoaderCircle className="spin" size={25} />
                <span>Finding your frequency...</span>
              </div>
            )}

            {error && (
              <p className="cinematic-error">{error}</p>
            )}

            {!loading && youtubeSongs.length > 0 && (
              <>
               
<div className="cinematic-results-heading">
  <div>
    <h3>{activeGenre}</h3>
    <span>{youtubeSongs.length} tracks</span>
  </div>

  <button
    className="cinematic-next-button"
    onClick={handleNextTracks}
    disabled={!nextPageToken || loading}
  >
    {loading ? "Loading..." : "Next Tracks →"}
  </button>
</div>

                <div className="cinematic-results-grid">
                  {youtubeSongs.map((song) => (
                    <button
                      className="cinematic-result-card"
                      key={song.videoId}
                      onClick={() => playYouTube(song)}
                    >
                      <div className="cinematic-result-image">
                        <img
                          src={song.thumbnail}
                          alt={song.title}
                        />

                        <span className="cinematic-result-play">
                          <Play size={20} fill="currentColor" />
                        </span>
                      </div>

                      <div className="cinematic-result-info">
                        <h4>{song.title}</h4>
                        <p>{song.channel}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;

