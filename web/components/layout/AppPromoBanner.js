"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, X } from "lucide-react";
import {
  useMobileAppConfig,
  linkFor,
  isDismissed,
  rememberDismissal,
  captionFor,
  PLATFORM_META,
} from "@/lib/appPromo";

const SHOW_DELAY_MS = 3000;

// Forms and staff tools: the banner would be in the way.
function hiddenOn(pathname) {
  return (
    pathname === "/questions/new" ||
    /^\/questions\/[^/]+\/edit$/.test(pathname) ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/moderation")
  );
}

function copyFor(link, platform, versionLabel) {
  if (link.kind === "apk") {
    const version = versionLabel ? ` ${versionLabel}` : "";
    return {
      text: `Free APK download${version}. Allow installs when asked.`,
      cta: "Download",
    };
  }
  return { text: `Free. ${captionFor(link.kind, platform)}.`, cta: "Get the app" };
}

export default function AppPromoBanner() {
  const pathname = usePathname();
  const { config, platform, ready } = useMobileAppConfig();
  const barRef = useRef(null);

  // Start dismissed so nothing flashes before localStorage has been read.
  const [dismissed, setDismissed] = useState(true);
  const [delayed, setDelayed] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    setDismissed(isDismissed());
    const timer = setTimeout(() => setDelayed(true), SHOW_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  // A fixed bar rides above the on-screen keyboard and would cover the field.
  useEffect(() => {
    function onFocusIn(event) {
      const el = event.target;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) {
        setTyping(true);
      }
    }
    function onFocusOut() {
      setTyping(false);
    }
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  const link = ready ? linkFor(config, platform) : null;
  const show = Boolean(link) && !dismissed && delayed && !typing && !hiddenOn(pathname);

  // Make room: the mobile Ask button reads --promo-offset, and the page gets
  // bottom padding so the footer is never covered. Nothing above moves.
  useEffect(() => {
    if (!show) return undefined;
    const height = barRef.current ? barRef.current.offsetHeight : 64;
    document.documentElement.style.setProperty("--promo-offset", `${height}px`);
    document.body.style.paddingBottom = `${height}px`;
    return () => {
      document.documentElement.style.removeProperty("--promo-offset");
      document.body.style.paddingBottom = "";
    };
  }, [show]);

  if (!show) return null;

  const meta = PLATFORM_META[platform] ?? PLATFORM_META.android;
  const PlatformIcon = meta.Icon;
  const { text, cta } = copyFor(link, platform, config.version_label);

  function dismiss() {
    rememberDismissal();
    setDismissed(true);
  }

  return (
    <div
      ref={barRef}
      role="region"
      aria-label="Get the mobile app"
      className="fixed inset-x-0 bottom-0 z-sticky border-t border-[var(--color-border)] bg-[var(--color-bg)] shadow-[0_-4px_16px_rgba(0,0,0,0.08)] animate-[fadeInUp_0.35s_ease_both] motion-reduce:animate-none"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex items-center gap-3 px-3 py-2.5">
        <span className="shrink-0 w-10 h-10 rounded-lg bg-accent text-white flex items-center justify-center">
          <PlatformIcon className="w-5 h-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight truncate">
            Academia Atlas for {meta.label}
          </p>
          <p className="text-xs text-muted leading-snug line-clamp-2">{text}</p>
        </div>
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            rememberDismissal();
            setTimeout(() => setDismissed(true), 300);
          }}
          className="shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-accent text-white"
        >
          {link.kind === "apk" && <Download className="w-3.5 h-3.5" aria-hidden="true" />}
          {cta}
        </a>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss"
          className="shrink-0 p-2 -mr-1 text-muted hover:text-[var(--color-text)]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}