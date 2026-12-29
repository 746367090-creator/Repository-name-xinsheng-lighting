"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductsSection, { type ProductsSectionProps } from "./ProductsSection";

// Reads ?category= on the client so /products can be fully static (ISR) while
// keeping the Header mega-menu filter links working. Must be rendered inside a
// Suspense boundary with a static full-list fallback for SEO. Applying the
// filter after mount avoids hydration mismatches with the static fallback.
export default function ProductsClient(props: Omit<ProductsSectionProps, "selected">) {
  const category = useSearchParams().get("category") || "";
  const [selected, setSelected] = useState("");
  useEffect(() => { setSelected(category); }, [category]);
  return <ProductsSection {...props} selected={selected} />;
}
