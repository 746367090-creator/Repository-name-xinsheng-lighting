"use client";
import Link from "next/link";
import { Menu, X, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import LanguageSwitcher from "./LanguageSwitcher";
const links = [["/", "Home"], ["/oem-odm", "OEM / ODM"], ["/factory", "Factory"], ["/applications", "Applications"], ["/search", "Product Search"], ["/about", "About Us"], ["/resources", "Resources"]];
import type { CategoryGroup } from "@/lib/category-groups-shared";
import { isMenuHidden } from "@/lib/category-groups-shared";
export type MenuTreeItem = { name: string; children: string[] };
export default function Header({ categories, groups = [], menuTree = [] }: { categories: string[]; groups?: CategoryGroup[]; menuTree?: MenuTreeItem[] }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const headerRef = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    if (!isHome) return;
    const onMove = (event: MouseEvent) => {
      if (window.scrollY > 120) { setRevealed(true); return; }
      const el = headerRef.current;
      if (event.clientY <= 36 || (el && el.contains(event.target as Node))) setRevealed(true);
      else if (event.clientY > 110) setRevealed(false);
    };
    const onScroll = () => setRevealed(window.scrollY > 120);
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("scroll", onScroll); };
  }, [isHome]);
  const categoryHref = (name: string) => `/products?category=${encodeURIComponent(name)}`;
  // Ordered level-1 categories come from menuTree (admin sort_order). Fall back
  // to the legacy categories list if menuTree is unavailable.
  const tree: MenuTreeItem[] = menuTree.length
    ? menuTree
    : categories.filter(name => !isMenuHidden(name)).map(name => ({
        name,
        children: (groups.find(group => group.name === name)?.children) || [],
      }));
  return <header ref={headerRef} className={`site-header${isHome ? " header-auto-hide" : ""}${isHome && revealed ? " header-revealed" : ""}`}><div className="container header-inner">
    <Link href="/" className="logo brand-image-link"><img src="/xinshern-logo.jpg" alt="XINSHERN Lighting"/></Link>
    <nav className="desktop-nav" aria-label="Main navigation">
      <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>Home</Link>
      <div className="nav-dropdown"><Link href="/products" aria-current={pathname.startsWith("/products") ? "page" : undefined}>Products</Link>
        <div className="mega-menu products-mega">
          <div className="mega-feature">
            <Link className="mega-feature-link" href="/products">
              <span className="mega-feature-kicker">Shop by category</span>
              <strong>All Products <ArrowRight size={16} aria-hidden="true"/></strong>
              <span className="mega-feature-sub">Explore the full lighting collection</span>
            </Link>
          </div>
          <div className="products-mega-body">
            <span className="mega-column-label">Featured collections</span>
            <nav className="pm-level1" aria-label="Product categories">
              {tree.map(item => (
                <div className={`pm-item${item.children.length ? " pm-has-children" : ""}`} key={item.name}>
                  <Link className="pm-level1-link" href={categoryHref(item.name)} prefetch={false}>{item.name}</Link>
                  {item.children.length > 0 && <div className="pm-level2">
                    {item.children.map(child => <Link key={child} href={categoryHref(child)} prefetch={false}>{child}</Link>)}
                  </div>}
                </div>
              ))}
            </nav>
          </div>
        </div>
      </div>
      {links.slice(1).map(([href, label]) => href === "/applications" ? (
        <div key={href} className="nav-dropdown">
          <Link href={href} aria-current={pathname.startsWith(href) ? "page" : undefined}>{label}</Link>
          <div className="mega-menu application-menu">
            {[["case","Case"],["guides","Solution"],["scenes","Scenes"]].map(([key,title])=>
              <Link key={key} href={`/applications#${key}`}>{title}</Link>
            )}
          </div>
        </div>
      ) : href === "/resources" ? (
        <div key={href} className="nav-dropdown">
          <Link href={href} aria-current={pathname.startsWith(href) ? "page" : undefined}>{label}</Link>
          <div className="mega-menu">
            <Link href="/resources#buyer-guides">Buyer Guides</Link>
            <Link href="/resources#news">News</Link>
            <Link href="/resources#purchasing-faq">Purchasing FAQ</Link>
            <Link href="/resources#product-catalog">Product Catalog</Link>
          </div>
        </div>
      ) : (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
      ))}
    </nav><LanguageSwitcher/><Link href="/contact" className="header-cta">Get a Quote</Link>
    <button type="button" className="menu-btn" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
    </div><nav id="mobile-navigation" aria-label="Mobile navigation" className={`mobile-menu ${open ? "open" : ""}`}><LanguageSwitcher loadScript={false}/>{[links[0], ["/products", "Products"], ...links.slice(1), ["/contact", "Get a Quote"]].map(([href, label]) => href === "/products" ? (
      <div key={href} className="mobile-products-group">
        <Link href={href} onClick={() => setOpen(false)}>{label}</Link>
        <span className="mobile-section-label">All Products</span>
        <Link className="mobile-all-link" href="/products" onClick={() => setOpen(false)}>Browse the full collection <ArrowRight size={13} aria-hidden="true"/></Link>
        <span className="mobile-section-label">Featured collections</span>
        {tree.map(item => item.children.length ? (
          <div className="mobile-mega-group" key={item.name}>
            <button type="button" className="mobile-group-toggle" aria-expanded={expanded === item.name} onClick={() => setExpanded(expanded === item.name ? null : item.name)}>{item.name} <span>{expanded === item.name ? "−" : "+"}</span></button>
            {expanded === item.name && <div className="mobile-group-children">
              <Link href={categoryHref(item.name)} onClick={() => setOpen(false)}>All {item.name}</Link>
              {item.children.map(child => <Link key={child} href={categoryHref(child)} onClick={() => setOpen(false)}>{child}</Link>)}
            </div>}
          </div>
        ) : (
          <Link className="mobile-solo-link" key={item.name} href={categoryHref(item.name)} onClick={() => setOpen(false)}>{item.name}</Link>
        ))}
      </div>
    ) : <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}</nav></header>;
}
