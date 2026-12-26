
import axiosInstance from "./axiosInstance";

export const searchYouTube = (query, pageToken = null) => {
  return axiosInstance.get("/youtube/search", {
    params: {
      query,
      ...(pageToken && { pageToken }),
    },
  });
};
