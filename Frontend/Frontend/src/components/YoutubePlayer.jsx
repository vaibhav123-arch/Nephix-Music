
import { useEffect, useRef } from "react";
import { usePlayer } from "../context/usePlayer";

const YouTubePlayer = ({ song }) => {
  const playerRef = useRef(null);
  const containerRef = useRef(null);
  const intervalRef = useRef(null);

  const {
    volume,
    next,
    registerYouTubePlayer,
    updateYouTubeState,
    updateYouTubeProgress,
  } = usePlayer();

  useEffect(() => {
    if (!song?.videoId) return;

    let cancelled = false;

    const createPlayer = () => {
      if (cancelled || !window.YT?.Player || !containerRef.current) return;

      const player = new window.YT.Player(containerRef.current, {
        width: "200",
        height: "200",
        videoId: song.videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: (event) => {
            if (cancelled) {
              event.target.destroy();
              return;
            }

            playerRef.current = event.target;
            registerYouTubePlayer(event.target);
            event.target.setVolume(volume * 100);
            event.target.playVideo();
          },

          onStateChange: (event) => {
            if (cancelled) return;

            const states = window.YT.PlayerState;

            if (event.data === states.PLAYING) {
              updateYouTubeState(true);
            } else if (event.data === states.PAUSED) {
              updateYouTubeState(false);
            } else if (event.data === states.ENDED) {
              updateYouTubeState(false);
              next();
            }
          },

          onError: (event) => {
            console.error("YouTube player error:", event.data);
            updateYouTubeState(false);
          },
        },
      });

      playerRef.current = player;
    };

    const handleApiReady = () => createPlayer();

    if (window.YT?.Player) {
      createPlayer();
    } else {
      const previousCallback = window.onYouTubeIframeAPIReady;

      window.onYouTubeIframeAPIReady = () => {
        previousCallback?.();
        handleApiReady();
      };

      if (!document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      )) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }

      registerYouTubePlayer(null);
    };
  }, [song?.videoId]);

  useEffect(() => {
    playerRef.current?.setVolume?.(volume * 100);
  }, [volume]);

  useEffect(() => {
    if (!playerRef.current) return;

    intervalRef.current = setInterval(() => {
      const player = playerRef.current;

      if (!player?.getCurrentTime || !player?.getDuration) return;

      updateYouTubeProgress(
        player.getCurrentTime(),
        player.getDuration()
      );
    }, 500);

    return () => {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, [song?.videoId, updateYouTubeProgress]);

  if (!song) return null;

  return (
    <div className="youtube-player-shell">
      <div ref={containerRef} />
    </div>
  );
};

export default YouTubePlayer;
