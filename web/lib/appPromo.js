import { useEffect, useState } from "react";
import { Apple, Bot } from "lucide-react";
import { clientFetch } from "@/lib/clientApi";

// Shared by the banner, the footer and sidebar links, and the admin form.
// Storage keys keep the academia. prefix, same as the other keys.
const CONFIG_KEY = "academia.appPromo.config";
const DISMISS_KEY = "academia.appPromo.dismissedAt";
const CONFIG_TTL_MS = 10 * 60 * 1000;
const DISMISS_MS = 30 * 24 * 60 * 60 * 1000;

// One place for how each device is named and drawn.
export const PLATFORM_META = {
  android: { label: "Android", Icon: Bot },
  ios: { label: "iPhone", Icon: Apple },
};

// "kind" is "apk" (direct download) or "store" (a store listing).
export function captionFor(kind, platform) {
  if (kind === "apk") return "Direct APK download";
  return platform === "ios" ? "On the App Store" : "On Google Play";
}

function storage(kind) {
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function read(kind, key) {
  try {
    return storage(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function write(kind, key, value) {
  try {
    storage(kind)?.setItem(key, value);
  } catch {
    /* storage unavailable, the feature just works without it */
  }
}

function remove(kind, key) {
  try {
    storage(kind)?.removeItem(key);
  } catch {
    /* storage unavailable */
  }
}

function readCachedConfig() {
  const raw = read("session", CONFIG_KEY);
  if (!raw) return null;
  try {
    const { savedAt, data } = JSON.parse(raw);
    if (Date.now() - savedAt < CONFIG_TTL_MS && data && typeof data === "object") return data;
  } catch {
    /* ignore a corrupted cache entry */
  }
  return null;
}

export function clearMobileAppConfigCache() {
  remove("session", CONFIG_KEY);
}

let inflight = null;

// One shared request: the banner, footer and sidebar all call this on mount.
// Any failure resolves to null, so the promotion simply stays hidden.
export function getMobileAppConfig() {
  const cached = readCachedConfig();
  if (cached) return Promise.resolve(cached);
  if (!inflight) {
    inflight = clientFetch("/mobile-app/")
      .then((data) => {
        write("session", CONFIG_KEY, JSON.stringify({ savedAt: Date.now(), data }));
        return data;
      })
      .catch(() => null)
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export function detectPlatform() {
  if (typeof navigator === "undefined") return null;
  const ua = navigator.userAgent || "";
  if (/android/i.test(ua)) return "android";
  if (/iphone|ipad|ipod/i.test(ua)) return "ios";
  // iPadOS asks for the desktop site and reports itself as a Mac with touch.
  if (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return "ios";
  return null;
}

// The backend already applied the priority rule (store beats APK). This only
// guards the shape and insists on https.
export function linkFor(config, platform) {
  if (!config?.enabled || !platform) return null;
  const link = config[platform];
  if (!link || typeof link.url !== "string" || !link.url.startsWith("https://")) return null;
  return link;
}

// Phones get their own platform. Desktop gets every link that exists.
export function linksForDisplay(config, platform) {
  if (!config?.enabled) return [];
  const keys = platform ? [platform] : ["android", "ios"];
  return keys
    .map((key) => ({ platform: key, ...linkFor(config, key) }))
    .filter((link) => link.url);
}

export function isDismissed() {
  const at = Number(read("local", DISMISS_KEY));
  return Number.isFinite(at) && at > 0 && Date.now() - at < DISMISS_MS;
}

export function rememberDismissal() {
  write("local", DISMISS_KEY, String(Date.now()));
}

export function useMobileAppConfig() {
  const [state, setState] = useState({ config: null, platform: null, ready: false });

  useEffect(() => {
    let cancelled = false;
    getMobileAppConfig().then((config) => {
      if (!cancelled) setState({ config, platform: detectPlatform(), ready: true });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}