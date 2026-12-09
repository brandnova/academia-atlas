"use client";

import { useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { clientFetch } from "@/lib/clientApi";
import ErrorMessage from "@/components/ui/ErrorMessage";

const SUPPORT_EMAIL = "brandnova.dev@gmail.com";

// Google's own multicolour "G", fine on both light and dark backgrounds.
function GoogleG() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="w-4 h-4 shrink-0">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export default function GoogleLoginButton() {
  const [scriptReady, setScriptReady] = useState(false);
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [suspended, setSuspended] = useState(false);
  const router = useRouter();
  const { refreshUser } = useAuth();

  function fail(message, isSuspended = false) {
    setStatus("error");
    setErrorMsg(message);
    setSuspended(isSuspended);
  }

  function dismiss() {
    setStatus("idle");
    setErrorMsg("");
    setSuspended(false);
  }

  function handleClick() {
    if (!scriptReady || !window.google) {
      fail("Still loading Google sign-in, try again in a moment.");
      return;
    }
    setStatus("loading");
    setErrorMsg("");
    setSuspended(false);

    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      scope: "email profile",
      callback: async (tokenResponse) => {
        if (tokenResponse.error) {
          fail("Google sign-in was cancelled or failed.");
          return;
        }
        try {
          await clientFetch("/auth/google/", {
            method: "POST",
            body: JSON.stringify({ access_token: tokenResponse.access_token }),
          });
          await refreshUser();
          setStatus("idle");
          router.push("/");
        } catch (err) {
          if (err.status === 403) {
            fail(err.message, true);
          } else if (err.status === 401) {
            fail("We couldn't verify your Google account. Please try again.");
          } else {
            fail(err.message);
          }
        }
      },
    });

    client.requestAccessToken();
  }

  return (
    <div className="relative shrink-0">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={() => setScriptReady(true)}
        onError={() =>
          fail("Couldn't load Google sign-in. Check your connection and refresh.")
        }
      />
      <button
        onClick={handleClick}
        disabled={status === "loading"}
        aria-label={status === "loading" ? "Signing in" : "Sign in with Google"}
        className="inline-flex items-center gap-2 whitespace-nowrap px-3 sm:px-4 py-2 rounded border border-[var(--color-border-strong)] disabled:opacity-50 text-sm"
      >
        <GoogleG />
        {status === "loading" ? (
          "Signing in..."
        ) : (
          <>
            <span className="sm:hidden">Sign in</span>
            <span className="hidden sm:inline">Sign in with Google</span>
          </>
        )}
      </button>

      {status === "error" && (
        <div className="absolute right-0 top-full mt-2 w-64 z-dropdown rounded-lg border border-[var(--color-border)] bg-white dark:bg-gray-800 shadow-lg p-3">
          <ErrorMessage size="xs">{errorMsg}</ErrorMessage>
          {suspended && (
            <p className="text-xs text-muted mt-2">
              If you think this is a mistake, contact {SUPPORT_EMAIL}.
            </p>
          )}
          <button type="button" onClick={dismiss} className="text-xs text-accent hover:underline mt-2">
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}