"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export default function ArticleAnalyticsTracker({
  type,
  id,
  title,
}: {
  type: "article" | "lab";
  id: string;
  title: string;
}) {
  useEffect(() => {
    trackEvent(type === "lab" ? "lab_view" : "article_view", {
      content_id: id,
      content_title: title,
    });
  }, [type, id, title]);

  return null;
}
