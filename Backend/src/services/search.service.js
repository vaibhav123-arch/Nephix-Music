
const Song = require("../models/song.model");
const Album = require("../models/album.model");
const Artist = require("../models/artist.model");

// Escape special regex characters in user search queries
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildTextFilter = (field, query) => ({
  [field]: {
    $regex: escapeRegex(query.trim()),
    $options: "i",
  },
});

// SEARCH SONGS
const searchSongs = async ({
  query = "",
  genre,
  artistId,
  albumId,
  page = 1,
  limit = 20,
}) => {
  const filter = {};

  if (query.trim()) {
    Object.assign(filter, buildTextFilter("title", query));
  }

  if (genre) filter.genre = genre;
  if (artistId) filter.artist = artistId;
  if (albumId) filter.album = albumId;

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));

  const skip = (safePage - 1) * safeLimit;

  const [results, total] = await Promise.all([
    Song.find(filter)
      .populate("artist", "name")
      .populate("album", "title coverImage")
      .skip(skip)
      .limit(safeLimit),

    Song.countDocuments(filter),
  ]);

  return {
    results,
    total,
    page: safePage,
    limit: safeLimit,
  };
};

// SEARCH ALBUMS
const searchAlbums = async (query = "") => {
  if (!query.trim()) return [];

  return Album.find(buildTextFilter("title", query))
    .populate("artist", "name");
};

// SEARCH ARTISTS
const searchArtists = async (query = "") => {
  if (!query.trim()) return [];

  return Artist.find(buildTextFilter("name", query));
};

module.exports = {
  searchSongs,
  searchAlbums,
  searchArtists,
};
