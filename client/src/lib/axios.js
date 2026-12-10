import axios from "axios";

const api = axios.create({
  // The deployed API answers on Render; a local build falls back to localhost.
  baseURL:
    process.env.REACT_APP_API_URL ||
    (window.location.hostname === "localhost" ? "http://localhost:5000" : "https://revquiz-api.onrender.com"),
});

export default api;
