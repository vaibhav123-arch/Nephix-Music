
import {
  useRef,
  useState,
  useEffect,
  useCallback,
} from "react";
import { PlayerContext } from "./PlayerContext";

import {
  playSong,
  getNextSong,
  getPreviousSong,
} from "../api/song.api";

// TEMPORARY LOCAL MP3 TEST MODE
const ENABLE_PLAYER_TEST_MODE = false;

const TEST_PLAYLIST = [
  {
    _id: "test-1",
    title: "Cosmic Dreams",
    artist: { name: "Nephix Test Studio" },
    coverimage: "/audio/test-cover.jpg",
    fileurl: "/audio/test-song.mp3",
  },
  {
    _id: "test-2",
    title: "Lost in Space",
    artist: { name: "Nephix Test Studio" },
    coverimage: "/audio/test-cover.jpg",
    fileurl: "/audio/test-song.mp3",
  },
  {
    _id: "test-3",
    title: "Starlight",
    artist: { name: "Nephix Test Studio" },
    coverimage: "/audio/test-cover.jpg",
    fileurl: "/audio/test-song.mp3",
  },
];

export const PlayerProvider = ({ children }) => {
  const [currentSong, setCurrentSong] = useState(null);
  const [youtubeSong, setYoutubeSong] = useState(null);
  const [youtubeQueue, setYoutubeQueue] = useState([]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(1);

  const [isTestMode, setIsTestMode] = useState(false);
  const [testIndex, setTestIndex] = useState(0);

  const audioRef = useRef(new Audio());
  const youtubePlayerRef = useRef(null);

  // LOCAL TEST TRACK
  const playTestTrack = useCallback(async (index) => {
    const song = TEST_PLAYLIST[index];
    if (!song) return;

    const audio = audioRef.current;
    audio.pause();

    setIsTestMode(true);
    setTestIndex(index);
    setYoutubeSong(null);
    setCurrentSong(song);
    setCurrentTime(0);
    setDuration(0);

    audio.src = song.fileurl;
    audio.volume = volume;
    audio.load();

    try {
      await audio.play();
    } catch (error) {
      console.error("Test audio playback failed:", error);
      setIsPlaying(false);
    }
  }, [volume]);

  // INITIALIZE TEST MODE
  useEffect(() => {
    if (!ENABLE_PLAYER_TEST_MODE) return;

    const song = TEST_PLAYLIST[0];
    const audio = audioRef.current;

    setIsTestMode(true);
    setTestIndex(0);
    setCurrentSong(song);

    audio.src = song.fileurl;
    audio.volume = volume;
    audio.load();

    return () => {
      audio.pause();
    };
  }, []);

  // PLAY A LOCAL BACKEND SONG
  const loadAndPlay = useCallback(async (song) => {
    const audio = audioRef.current;

    audio.pause();

    setIsTestMode(false);
    setYoutubeSong(null);
    setCurrentSong(song);
    setCurrentTime(0);
    setDuration(0);

    audio.src = song.fileurl;
    audio.volume = volume;
    audio.load();

    try {
      await audio.play();
    } catch (error) {
      console.error("Local playback failed:", error);
      setIsPlaying(false);
    }
  }, [volume]);

  const play = useCallback(async (songId) => {
    try {
      const res = await playSong(songId);
      await loadAndPlay(res.data.data.song);
    } catch (error) {
      console.error("Couldn't play song:", error);
    }
  }, [loadAndPlay]);

  // YOUTUBE MUSIC
  const playYouTube = useCallback((song, queue = []) => {
    if (!song) return;

    audioRef.current.pause();

    setIsTestMode(false);
    setCurrentSong(null);
    setYoutubeSong(song);
    setYoutubeQueue(queue);

    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  // REGISTER YOUTUBE PLAYER
  const registerYouTubePlayer = useCallback((player) => {
    youtubePlayerRef.current = player;
  }, []);

  const updateYouTubeState = useCallback((playing) => {
    setIsPlaying(playing);
  }, []);

  const updateYouTubeProgress = useCallback((time, total) => {
    setCurrentTime(Number.isFinite(time) ? time : 0);
    setDuration(Number.isFinite(total) ? total : 0);
  }, []);

  // PLAY / PAUSE
  const togglePlayPause = useCallback(async () => {
    if (youtubeSong) {
      const player = youtubePlayerRef.current;
      if (!player) return;

      if (isPlaying) {
        player.pauseVideo();
      } else {
        player.playVideo();
      }
      return;
    }

    const audio = audioRef.current;
    if (!currentSong) return;

    if (isPlaying) {
      audio.pause();
    } else {
      try {
        await audio.play();
      } catch (error) {
        console.error("Playback failed:", error);
        setIsPlaying(false);
      }
    }
  }, [youtubeSong, isPlaying, currentSong]);

  // NEXT SONG
  const next = useCallback(async () => {
    if (isTestMode) {
      const nextIndex = (testIndex + 1) % TEST_PLAYLIST.length;
      await playTestTrack(nextIndex);
      return;
    }

    if (youtubeSong) {
      const index = youtubeQueue.findIndex(
        (song) => song.videoId === youtubeSong.videoId
      );

      if (index >= 0 && index < youtubeQueue.length - 1) {
        playYouTube(youtubeQueue[index + 1], youtubeQueue);
      }
      return;
    }

    if (!currentSong) return;

    try {
      const res = await getNextSong(currentSong._id);
      await play(res.data.data.song._id);
    } catch (error) {
      console.error("Couldn't play next song:", error);
    }
  }, [
    isTestMode,
    testIndex,
    playTestTrack,
    youtubeSong,
    youtubeQueue,
    playYouTube,
    currentSong,
    play,
  ]);

  // PREVIOUS SONG
  const previous = useCallback(async () => {
    if (isTestMode) {
      const previousIndex =
        (testIndex - 1 + TEST_PLAYLIST.length) % TEST_PLAYLIST.length;

      await playTestTrack(previousIndex);
      return;
    }

    if (youtubeSong) {
      const index = youtubeQueue.findIndex(
        (song) => song.videoId === youtubeSong.videoId
      );

      if (index > 0) {
        playYouTube(youtubeQueue[index - 1], youtubeQueue);
      }
      return;
    }

    if (!currentSong) return;

    try {
      const res = await getPreviousSong(currentSong._id);
      await play(res.data.data.song._id);
    } catch (error) {
      console.error("Couldn't play previous song:", error);
    }
  }, [
    isTestMode,
    testIndex,
    playTestTrack,
    youtubeSong,
    youtubeQueue,
    playYouTube,
    currentSong,
    play,
  ]);

  // SEEK
  const seek = useCallback((time) => {
    const safeTime = Math.max(0, Math.min(time, duration || 0));

    if (youtubeSong) {
      youtubePlayerRef.current?.seekTo(safeTime, true);
    } else {
      audioRef.current.currentTime = safeTime;
    }

    setCurrentTime(safeTime);
  }, [youtubeSong, duration]);

  // VOLUME
  const setVolume = useCallback((value) => {
    const safeVolume = Math.max(0, Math.min(1, value));

    setVolumeState(safeVolume);
    audioRef.current.volume = safeVolume;

    youtubePlayerRef.current?.setVolume(safeVolume * 100);
  }, []);

  // LOCAL AUDIO EVENTS
  useEffect(() => {
    const audio = audioRef.current;

    const updateTime = () => {
      setCurrentTime(audio.currentTime || 0);
    };

    const updateDuration = () => {
      if (Number.isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    const handleEnded = () => next();

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    const handleError = () => {
      if (audio.error) {
        console.error(
          "Audio error:",
          audio.error.code,
          audio.error.message
        );
      }
      setIsPlaying(false);
    };

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("durationchange", updateDuration);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("error", handleError);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("durationchange", updateDuration);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("error", handleError);
    };
  }, [next]);

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        youtubeSong,
        youtubeQueue,

        isPlaying,
        currentTime,
        duration,
        volume,

        play,
        playYouTube,
        togglePlayPause,
        next,
        previous,
        seek,
        setVolume,

        registerYouTubePlayer,
        updateYouTubeState,
        updateYouTubeProgress,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};
