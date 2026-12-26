
import { useEffect, useState } from "react";

import {
  searchSongs,
  searchAlbums,
  searchArtists,
  searchSuggestions,
} from "../api/search.api";

import { searchYouTube } from "../api/youtube.api";
import { addYouTubeRecentlyPlayed } from "../api/history.api";
import { usePlayer } from "../context/usePlayer";

import scene3 from "../assets/videos/5af9009a71.mp4";

const Search = () => {
  const [query, setQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [songs, setSongs] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [artists, setArtists] = useState([]);
  const [youtubeSongs, setYoutubeSongs] = useState([]);

  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [nextPageToken, setNextPageToken] = useState(null);

  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);

  const [error, setError] = useState("");
  const [moreError, setMoreError] = useState("");

const { play, playYouTube } = usePlayer();

  // LIVE SEARCH SUGGESTIONS
  useEffect(() => {
    const searchTerm = query.trim();

    if (!searchTerm) {
      setSuggestions([]);
      setShowSuggestions(false);
      setSuggestionsLoading(false);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setSuggestionsLoading(true);

        const response = await searchSuggestions(searchTerm);

        if (cancelled) return;

        const data = response?.data?.data;

        const songs = Array.isArray(data?.songs)
          ? data.songs
          : [];

        setSuggestions(songs);
        setShowSuggestions(true);
      } catch (error) {
        if (cancelled) return;

        console.error("Suggestions failed:", error);

        setSuggestions([]);
        setShowSuggestions(false);
      } finally {
        if (!cancelled) {
          setSuggestionsLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  // MAIN SEARCH
  const performSearch = async (searchTerm) => {
    const term = searchTerm.trim();

    if (!term) return;

    setShowSuggestions(false);
    setQuery(term);
    setSearchQuery(term);

    setLoading(true);
    setError("");
    setMoreError("");

    setNextPageToken(null);

    setSongs([]);
    setAlbums([]);
    setArtists([]);
    setYoutubeSongs([]);

    try {
      const [
        musicResponse,
        albumsResponse,
        artistsResponse,
        youtubeResponse,
      ] = await Promise.all([
        searchSongs(term),
        searchAlbums(term),
        searchArtists(term),
        searchYouTube(term),
      ]);

      const musicData = musicResponse?.data?.data;
      const albumData = albumsResponse?.data?.data;
      const artistData = artistsResponse?.data?.data;
      const youtubeData = youtubeResponse?.data?.data;

      setSongs(
        Array.isArray(musicData?.results)
          ? musicData.results
          : []
      );

      setAlbums(
        Array.isArray(albumData?.albums)
          ? albumData.albums
          : []
      );

      setArtists(
        Array.isArray(artistData?.artists)
          ? artistData.artists
          : []
      );

      setYoutubeSongs(
        Array.isArray(youtubeData?.songs)
          ? youtubeData.songs
          : []
      );

      setNextPageToken(youtubeData?.nextPageToken || null);
    } catch (error) {
      console.error("Search failed:", error);

      setError("Something went wrong. Please try again.");

      setSongs([]);
      setAlbums([]);
      setArtists([]);
      setYoutubeSongs([]);
      setNextPageToken(null);
    } finally {
      setLoading(false);
    }
  };

  // HANDLE SEARCH FORM
  const handleSearch = (e) => {
    e.preventDefault();
    performSearch(query);
  };

  // LOAD MORE YOUTUBE RESULTS
  const loadMoreYouTube = async () => {
    if (!nextPageToken || loadingMore) return;

    setLoadingMore(true);
    setMoreError("");

    try {
      const response = await searchYouTube(
        searchQuery,
        nextPageToken
      );

      const data = response?.data?.data;

      const newSongs = Array.isArray(data?.songs)
        ? data.songs
        : [];

      setYoutubeSongs((previousSongs) => {
        const existingIds = new Set(
          previousSongs.map((song) => song.videoId)
        );

        const uniqueSongs = newSongs.filter(
          (song) => !existingIds.has(song.videoId)
        );

        return [...previousSongs, ...uniqueSongs];
      });

      setNextPageToken(data?.nextPageToken || null);
    } catch (error) {
      console.error("Load more failed:", error);

      setMoreError(
        "Couldn't load more songs. Please try again."
      );
    } finally {
      setLoadingMore(false);
    }
  };

  // PLAY YOUTUBE SONG
const playYouTubeSong = async (song) => {
  try {
    playYouTube(song, youtubeSongs);
    await addYouTubeRecentlyPlayed(song);
  } catch (error) {
    console.error("Failed to save recently played:", error);
  }
};

  // SELECT SUGGESTION AND SEARCH
  const selectSuggestion = (title) => {
    setQuery(title);
    setShowSuggestions(false);
    setSuggestions([]);
    performSearch(title);
  };

  // CLEAR SEARCH
  const clearSearch = () => {
    setQuery("");
    setSearchQuery("");

    setSuggestions([]);
    setShowSuggestions(false);

    setSongs([]);
    setAlbums([]);
    setArtists([]);
    setYoutubeSongs([]);

    setNextPageToken(null);
    setError("");
    setMoreError("");
  };

  const hasSuggestions = suggestions.length > 0;

  const hasResults =
    songs.length > 0 ||
    albums.length > 0 ||
    artists.length > 0 ||
    youtubeSongs.length > 0;

  return (
    <div className="cinematic-search-page">
      {/* BACKGROUND VIDEO */}
      <video
        className="cinematic-search-video"
        autoPlay
        muted
        loop
        playsInline
      >
        <source src={scene3} type="video/mp4" />
      </video>

      <div className="cinematic-search-overlay"></div>

      <div className="cinematic-search-content">
        {/* HERO */}
        <section className="search-hero">
          <div className="search-eyebrow">
            <span className="search-eyebrow-line"></span>
            THE SOUND OF DISCOVERY
          </div>

          <h1>
            FIND YOUR
            <span> FREQUENCY.</span>
          </h1>

          <p className="search-hero-description">
            Every sound has a story.
            Find the one that speaks to you.
          </p>

          <div className="search-floating-words">
            <span>DISCOVER</span>
            <span>FEEL</span>
            <span>LISTEN</span>
            <span>REPEAT</span>
          </div>

          {/* SEARCH FORM */}
          <form
            className="cinematic-search-form"
            onSubmit={handleSearch}
          >
            <div className="cinematic-search-input-wrapper">
              <span className="search-icon">⌕</span>

              <input
                type="text"
                placeholder="Search songs, albums, artists..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => {
                  if (query.trim()) {
                    setShowSuggestions(true);
                  }
                }}
                autoComplete="off"
              />

              {query && (
                <button
                  type="button"
                  className="search-clear-button"
                  onClick={clearSearch}
                >
                  ×
                </button>
              )}

              {/* LIVE SUGGESTIONS DROPDOWN */}
              {showSuggestions && query.trim() && (
                <div className="cinematic-suggestions">
                  {suggestionsLoading ? (
                    <div className="cinematic-suggestion-item">
                      <div>
                        <strong>Searching...</strong>
                        <span>Finding your next sound</span>
                      </div>
                    </div>
                  ) : hasSuggestions ? (
                    suggestions.map((song) => (
                      <button
                        type="button"
                        key={song.videoId}
                        className="cinematic-suggestion-item"
                        onClick={() =>
                          selectSuggestion(song.title)
                        }
                      >
                        <div>
                          <strong>{song.title}</strong>
                          <span>{song.channel}</span>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="cinematic-suggestion-item">
                      <div>
                        <strong>No suggestions found</strong>
                        <span>Try another search</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="cinematic-search-button"
              disabled={loading}
            >
              {loading ? "SEARCHING..." : "SEARCH"}
              <span>↗</span>
            </button>
          </form>

          <div className="search-hero-footer">
            <span>YOUR MUSIC. YOUR WORLD.</span>
            <span>NEPHIX MUSIC / SEARCH</span>
          </div>
        </section>

        {/* SEARCH RESULTS */}
        <section className="cinematic-search-results">
          {searchQuery && (
            <div className="search-results-heading">
              <div>
                <span className="search-section-label">
                  SEARCH RESULTS
                </span>

                <h2>
                  Discovering <span>"{searchQuery}"</span>
                </h2>
              </div>

              {hasResults && (
                <span className="search-results-count">
                  {songs.length +
                    albums.length +
                    artists.length +
                    youtubeSongs.length}{" "}
                  RESULTS
                </span>
              )}
            </div>
          )}

          {loading && (
            <div className="cinematic-search-loading">
              <div className="search-loader"></div>
              <p>SEARCHING THE FREQUENCIES...</p>
            </div>
          )}

          {error && (
            <p className="cinematic-search-error">{error}</p>
          )}

          {/* LOCAL SONGS */}
          {songs.length > 0 && (
            <div className="search-result-section">
              <h3>YOUR MUSIC LIBRARY</h3>

              <div className="cinematic-search-grid">
                {songs.map((song) => (
                  <div
                    key={song._id}
                    className="cinematic-search-card"
                  >
                    <div className="search-card-image">
                      <img
                        src={song.coverImage}
                        alt={song.title}
                      />

                      <button
                        onClick={() => play(song._id)}
                        className="search-card-play"
                      >
                        ▶
                      </button>
                    </div>

                    <h4>{song.title}</h4>
                    <p>YOUR LIBRARY</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ALBUMS */}
          {albums.length > 0 && (
            <div className="search-result-section">
              <h3>ALBUMS</h3>

              <div className="cinematic-search-grid">
                {albums.map((album) => (
                  <div
                    key={album._id}
                    className="cinematic-search-card"
                  >
                    <div className="search-card-image">
                      <img
                        src={album.coverImage}
                        alt={album.title}
                      />
                    </div>

                    <h4>{album.title}</h4>
                    <p>ALBUM</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ARTISTS */}
          {artists.length > 0 && (
            <div className="search-result-section">
              <h3>ARTISTS</h3>

              <div className="cinematic-search-grid">
                {artists.map((artist) => (
                  <div
                    key={artist._id}
                    className="cinematic-search-card"
                  >
                    <div className="search-card-image search-artist-image">
                      <img
                        src={artist.image}
                        alt={artist.name}
                      />
                    </div>

                    <h4>{artist.name}</h4>
                    <p>ARTIST</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* YOUTUBE SONGS */}
          {youtubeSongs.length > 0 && (
            <div className="search-result-section">
              <h3>FROM THE WORLD OF MUSIC</h3>

              <div className="cinematic-search-grid">
                {youtubeSongs.map((song) => (
                  <div
                    key={song.videoId}
                    className="cinematic-search-card"
                  >
                    <div className="search-card-image">
                      <img
                        src={song.thumbnail}
                        alt={song.title}
                      />

                      <button
                        onClick={() => playYouTubeSong(song)}
                        className="search-card-play"
                      >
                        ▶
                      </button>
                    </div>

                    <h4>{song.title}</h4>
                    <p>{song.channel}</p>
                  </div>
                ))}
              </div>

              {/* LOAD MORE */}
              {nextPageToken && (
                <div className="search-load-more-wrapper">
                  <button
                    className="cinematic-search-button"
                    onClick={loadMoreYouTube}
                    disabled={loadingMore}
                  >
                    {loadingMore ? "LOADING..." : "LOAD MORE"}
                    <span>↗</span>
                  </button>
                </div>
              )}

              {moreError && (
                <p className="cinematic-search-error">
                  {moreError}
                </p>
              )}
            </div>
          )}

          {/* EMPTY STATE */}
          {searchQuery &&
            !loading &&
            !error &&
            !hasResults && (
              <div className="cinematic-search-empty">
                <span>∅</span>
                <h3>NOTHING FOUND.</h3>
                <p>
                  Try another search. Your next favourite
                  sound might be waiting.
                </p>
              </div>
            )}
        </section>

        {/* BOTTOM ATMOSPHERE */}
        {!searchQuery && (
          <section className="search-bottom-message">
            <span>01 / ENDLESS POSSIBILITIES</span>
            <p>
              THE NEXT SOUND YOU LOVE
              <br />
              IS JUST A SEARCH AWAY.
            </p>
          </section>
        )}
      </div>
    </div>
  );
};

export default Search;
