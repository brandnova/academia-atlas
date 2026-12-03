"use client";

import {
  useMobileAppConfig,
  linksForDisplay,
  captionFor,
  PLATFORM_META,
} from "@/lib/appPromo";

export default function GetAppLinks({ variant = "footer", className = "", onNavigate }) {
  const { config, platform, ready } = useMobileAppConfig();
  if (!ready) return null;

  const links = linksForDisplay(config, platform);
  if (links.length === 0) return null;

  if (variant === "sidebar") {
    return (
      <div className={className}>
        {links.map((link) => {
          const { label, Icon } = PLATFORM_META[link.platform];
          return (
            <a
              key={link.platform}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onNavigate}
              className="flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block leading-tight">Get the {label} app</span>
                <span className="block text-xs text-muted leading-tight">
                  {captionFor(link.kind, link.platform)}
                </span>
              </span>
            </a>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 ${className}`}>
      <span>Get the app:</span>
      {links.map((link) => {
        const { label, Icon } = PLATFORM_META[link.platform];
        return (
          <a
            key={link.platform}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            title={captionFor(link.kind, link.platform)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] px-2.5 py-1 text-xs text-[var(--color-text)] hover:border-accent hover:text-accent transition-colors"
          >
            <Icon size={14} aria-hidden="true" />
            {label}
          </a>
        );
      })}
    </div>
  );
}