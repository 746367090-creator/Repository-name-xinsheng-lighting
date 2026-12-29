"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ApplicationsView from "@/components/ApplicationsView";
import type { ApplicationsViewProps } from "@/components/ApplicationsView";

// Reads ?category= on the client so /applications stays fully static (ISR) while
// "View All Cases / Solutions / Scenes" links keep working. Applying the filter
// after mount keeps the first client render identical to the static HTML fallback
// and avoids React hydration mismatches.
export default function ApplicationsClient(props: Omit<ApplicationsViewProps, "category">) {
  const category = useSearchParams().get("category") || "";
  const [activeCategory, setActiveCategory] = useState("");
  useEffect(() => { setActiveCategory(category); }, [category]);
  return <ApplicationsView {...props} category={activeCategory} />;
}
