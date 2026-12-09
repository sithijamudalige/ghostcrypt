"use client";

export type TrackableEventName =
  | "page_view"
  | "article_view"
  | "lab_view"
  | "quiz_start"
  | "quiz_complete"
  | "resource_download"
  | "outbound_youtube"
  | "internal_search";

export function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("cookie-consent") === "true";
}

export function trackEvent(
  eventName: TrackableEventName,
  params: Record<string, string | number | boolean | undefined> = {}
) {
  if (typeof window === "undefined") return;
  if (!hasAnalyticsConsent()) return;

  const gtag = (window as any).gtag;
  if (typeof gtag === "function") {
    gtag("event", eventName, params);
  }
}
