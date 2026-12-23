"use client";

import { useSearchParams } from "next/navigation";
import ProductsSection, { type ProductsSectionProps } from "./ProductsSection";

// Reads ?category= on the client so /products can be fully static (ISR) while
// keeping the Header mega-menu filter links working. Must be rendered inside a
// Suspense boundary with a static full-list fallback for SEO.
export default function ProductsClient(props: Omit<ProductsSectionProps, "selected">) {
  const selected = useSearchParams().get("category") || "";
  return <ProductsSection {...props} selected={selected} />;
}
