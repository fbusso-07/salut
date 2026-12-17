"use client";

import { useEffect } from "react";
import { pushRecent, type RecentItem } from "@/lib/recent";

// Remembers this gift in "Recently viewed" (this browser only).
export default function TrackView(props: RecentItem) {
  const { slug, title, photo, cents } = props;
  useEffect(() => {
    pushRecent({ slug, title, photo, cents });
  }, [slug, title, photo, cents]);
  return null;
}
