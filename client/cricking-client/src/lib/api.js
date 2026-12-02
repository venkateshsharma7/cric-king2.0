import axios from "axios";

export const SERVER_URL = import.meta.env.VITE_SERVER_URL || "https://cric-king2-0.onrender.com";

const api = axios.create({ baseURL: `${SERVER_URL}/api`, timeout: 60000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired or revoked token signs the user out everywhere in the app.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem("token")) {
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(err);
  },
);

// Human-readable message from any API or network error.
export function errorMessage(err, fallback = "Something went wrong") {
  if (err?.code === "ECONNABORTED") return "The server is waking up, try again in a moment";
  if (!err?.response) return "Can't reach the server. Check your connection.";
  return err.response.data?.message || err.response.data?.error || fallback;
}

export default api;
