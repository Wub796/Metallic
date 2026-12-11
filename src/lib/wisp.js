const FALLBACK_WISP = "wss://freebuff-wisp.onrender.com/";

export const defaultWispUrl = import.meta.env.VITE_WISP_URL
  ? import.meta.env.VITE_WISP_URL.replace("{host}", location.hostname)
  : FALLBACK_WISP;
