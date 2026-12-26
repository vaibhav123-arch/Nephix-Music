
import { useEffect, useRef } from "react";
import {
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import gsap from "gsap";
import { usePlayer } from "../context/usePlayer";

const PlayerBar = () => {
  const {
    currentSong,
    youtubeSong,
    isPlaying,
    togglePlayPause,
    next,
    previous,
    currentTime,
    duration,
    seek,
    volume,
    setVolume,
  } = usePlayer();

  const playerRef = useRef(null);

  const activeSong = currentSong || youtubeSong;

  // Show player only when a song is selected
  useEffect(() => {
    if (!activeSong || !playerRef.current) return;

    gsap.fromTo(
      playerRef.current,
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.45,
        ease: "power3.out",
        clearProps: "transform",
      }
    );
  }, [activeSong]);

  if (!activeSong) return null;

  const formatTime = (time) => {
    if (!Number.isFinite(time) || time < 0) return "0:00";

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60)
      .toString()
      .padStart(2, "0");

    return `${minutes}:${seconds}`;
  };

  const progress =
    duration > 0
      ? Math.min(Math.max((currentTime / duration) * 100, 0), 100)
      : 0;

  const cover =
    currentSong?.coverimage ||
    currentSong?.coverImage ||
    youtubeSong?.thumbnail ||
    "/audio/test-cover.jpg";

  const artist =
    currentSong?.artist?.name ||
    youtubeSong?.channel ||
    "Unknown artist";

  return (
    <div ref={playerRef} className="player-bar">
      <div className="player-song">
        <img
          src={cover}
          alt={activeSong.title || "Song cover"}
          className="player-cover"
          onError={(e) => {
            e.currentTarget.src = "/audio/test-cover.jpg";
          }}
        />

        <div className="player-song-info">
          <p className="player-song-title">
            {activeSong.title || "Unknown track"}
          </p>
          <p className="player-song-artist">{artist}</p>
        </div>
      </div>

      <div className="player-center">
        <div className="player-controls">
          <button
            onClick={previous}
            aria-label="Previous song"
            title="Previous"
          >
            <SkipBack size={19} />
          </button>

          <button
            className={`player-play lotus-button ${
              isPlaying ? "lotus-open" : "lotus-closed"
            }`}
            onClick={togglePlayPause}
            aria-label={isPlaying ? "Pause" : "Play"}
            title={isPlaying ? "Pause" : "Play"}
          >
            <svg
              className="lotus-icon"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                className="lotus-petal petal-center"
                d="M32 7 C19 21 23 36 32 43 C41 36 45 21 32 7Z"
              />
              <path
                className="lotus-petal petal-left"
                d="M29 42 C12 40 8 28 12 17 C25 21 31 31 29 42Z"
              />
              <path
                className="lotus-petal petal-left-outer"
                d="M27 43 C10 48 5 39 5 30 C17 29 25 35 27 43Z"
              />
              <path
                className="lotus-petal petal-right"
                d="M35 42 C52 40 56 28 52 17 C39 21 33 31 35 42Z"
              />
              <path
                className="lotus-petal petal-right-outer"
                d="M37 43 C54 48 59 39 59 30 C47 29 39 35 37 43Z"
              />
              <path
                className="lotus-base"
                d="M17 47 Q32 56 47 47"
              />
            </svg>
          </button>

          <button
            onClick={next}
            aria-label="Next song"
            title="Next"
          >
            <SkipForward size={19} />
          </button>
        </div>

        <div className="player-progress">
          <span className="player-time">
            {formatTime(currentTime)}
          </span>

          <div className="player-timeline">
            <div
              className="player-timeline-fill"
              style={{ width: `${progress}%` }}
            />

            <input
              type="range"
              min="0"
              max={duration || 0}
              step="0.1"
              value={Math.min(currentTime, duration || 0)}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label="Seek song"
              disabled={!duration}
            />

            <div
              className="player-star"
              style={{ left: `${progress}%` }}
            >
              ✦
            </div>
          </div>

          <span className="player-time">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      <div className="player-volume">
        <button
          className="player-volume-button"
          onClick={() => setVolume(volume > 0 ? 0 : 1)}
          aria-label={volume > 0 ? "Mute" : "Unmute"}
          title={volume > 0 ? "Mute" : "Unmute"}
        >
          {volume > 0 ? (
            <Volume2 size={19} />
          ) : (
            <VolumeX size={19} />
          )}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Volume"
        />
      </div>
    </div>
  );
};

export default PlayerBar;

