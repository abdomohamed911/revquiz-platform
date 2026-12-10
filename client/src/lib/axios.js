import axios from "axios";

const api = axios.create({
  // The deployed API answers on Render; a local build falls back to localhost.
  baseURL:
    process.env.REACT_APP_API_URL ||
    (window.location.hostname === "localhost" ? "http://localhost:5000" : "https://revquiz-api.onrender.com"),
});

// A stale or expired token used to leave every page stuck on its own failure
// message ("Failed to load quiz", "Failed to load profile"), because each page
// caught the 401 and rendered an error. Clearing the token and sending the person
// to the login screen in one place keeps every page honest about why it has no
// data. A failed login is left alone: that 401 answers the attempt, it is not an
// expired session.
const AUTH_ROUTE = /\/auth\/(login|signup)$/;

export function handleResponseError(error) {
  const status = error?.response?.status;
  const url = error?.config?.url || "";
  const hasToken = typeof localStorage !== "undefined" && localStorage.getItem("token");

  if (status === 401 && hasToken && !AUTH_ROUTE.test(url)) {
    localStorage.removeItem("token");
    window.dispatchEvent(new CustomEvent("revquiz:session-expired"));
  }

  return Promise.reject(error);
}

api.interceptors.response.use((response) => response, handleResponseError);

export default api;
