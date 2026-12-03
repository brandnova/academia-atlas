"use client";

import { useEffect, useState } from "react";
import { clientFetch } from "@/lib/clientApi";
import { fieldErrorsFrom } from "@/lib/formErrors";
import { timeAgo } from "@/lib/timeAgo";
import { clearMobileAppConfigCache } from "@/lib/appPromo";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Skeleton from "@/components/ui/Skeleton";
import { FormField, Input } from "@/components/ui/FormControls";

const FIELD_MAP = {
  version_label: "version_label",
  apk_url: "apk_url",
  play_store_url: "play_store_url",
  app_store_url: "app_store_url",
};

function toForm(data) {
  return {
    is_enabled: Boolean(data.is_enabled),
    version_label: data.version_label || "",
    apk_url: data.apk_url || "",
    play_store_url: data.play_store_url || "",
    app_store_url: data.app_store_url || "",
  };
}

// Mirrors the backend rule so the admin sees what visitors will get.
function visitorSummary(form) {
  const android = form.play_store_url.trim()
    ? "the Google Play link"
    : form.apk_url.trim()
    ? "the APK download link"
    : "nothing";
  const ios = form.app_store_url.trim() ? "the App Store link" : "nothing";
  return { android, ios };
}

export default function MobileAppManager() {
  const [form, setForm] = useState(null);
  const [meta, setMeta] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState("");

  useEffect(() => {
    let cancelled = false;
    clientFetch("/admin/mobile-app/")
      .then((data) => {
        if (cancelled) return;
        setForm(toForm(data));
        setMeta({ updated_by: data.updated_by, updated_at: data.updated_at });
        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message);
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    setSaved(false);
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setGeneralError("");
    setFieldErrors({});
    try {
      const data = await clientFetch("/admin/mobile-app/", {
        method: "PATCH",
        body: JSON.stringify({
          is_enabled: form.is_enabled,
          version_label: form.version_label.trim(),
          apk_url: form.apk_url.trim(),
          play_store_url: form.play_store_url.trim(),
          app_store_url: form.app_store_url.trim(),
        }),
      });
      setForm(toForm(data));
      setMeta({ updated_by: data.updated_by, updated_at: data.updated_at });
      clearMobileAppConfigCache(); // the banner on this browser updates right away
      setSaved(true);
    } catch (err) {
      const parsed = fieldErrorsFrom(err, FIELD_MAP);
      setFieldErrors(parsed.fields);
      setGeneralError(parsed.general);
    } finally {
      setSaving(false);
    }
  }

  if (status === "loading") {
    return (
      <div className="space-y-3 max-w-xl">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (status === "error") {
    return <ErrorMessage>Couldn't load the app settings: {loadError}</ErrorMessage>;
  }

  const summary = visitorSummary(form);

  return (
    <form onSubmit={handleSave} noValidate className="max-w-xl space-y-4">
      <div>
        <h2 className="font-semibold">Mobile app promotion</h2>
        <p className="text-sm text-muted">
          Controls the slim "Get the app" banner on phones and the footer and sidebar links.
          Paste links only, hosting the file is up to you.
        </p>
      </div>

      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input
          type="checkbox"
          checked={form.is_enabled}
          onChange={(e) => setField("is_enabled", e.target.checked)}
          className="rounded border-[var(--color-border-strong)]"
        />
        Show the banner and "Get the app" links
      </label>

      <FormField
        label="Version label (optional)"
        hint='Shown next to the APK, for example "v1.0.0 beta".'
        error={fieldErrors.version_label}
      >
        {(field) => (
          <Input
            {...field}
            value={form.version_label}
            onChange={(e) => setField("version_label", e.target.value)}
            maxLength={40}
          />
        )}
      </FormField>

      <FormField
        label="Android APK link"
        hint="Direct download, must start with https://. GitHub Releases works well."
        error={fieldErrors.apk_url}
      >
        {(field) => (
          <Input
            {...field}
            value={form.apk_url}
            onChange={(e) => setField("apk_url", e.target.value)}
            placeholder="https://github.com/.../releases/latest/download/academia-atlas.apk"
          />
        )}
      </FormField>

      <FormField
        label="Google Play link"
        hint="When set, Android visitors get this instead of the APK."
        error={fieldErrors.play_store_url}
      >
        {(field) => (
          <Input
            {...field}
            value={form.play_store_url}
            onChange={(e) => setField("play_store_url", e.target.value)}
            placeholder="https://play.google.com/store/apps/details?id=..."
          />
        )}
      </FormField>

      <FormField
        label="App Store link"
        hint="iPhone visitors only see the banner when this is set. A TestFlight link works."
        error={fieldErrors.app_store_url}
      >
        {(field) => (
          <Input
            {...field}
            value={form.app_store_url}
            onChange={(e) => setField("app_store_url", e.target.value)}
            placeholder="https://apps.apple.com/app/..."
          />
        )}
      </FormField>

      <div className="rounded border border-[var(--color-border)] p-3 text-sm space-y-1">
        <p className="font-medium">
          {form.is_enabled ? "What visitors will get" : "Currently off, visitors see nothing"}
        </p>
        <p className="text-muted">Android phones: {summary.android}</p>
        <p className="text-muted">iPhones: {summary.ios}</p>
      </div>

      <ErrorMessage>{generalError}</ErrorMessage>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="text-sm px-4 py-2 rounded bg-accent text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        {saved && (
          <span role="status" className="text-sm text-success dark:text-success-dark">
            Saved.
          </span>
        )}
      </div>

      {meta?.updated_at && (
        <p className="text-xs text-muted">
          Last updated {timeAgo(meta.updated_at)}
          {meta.updated_by ? ` by ${meta.updated_by.full_name}` : ""}.
        </p>
      )}
    </form>
  );
}