"use client";
import Link from "next/link";
import { Menu, X, ArrowRight } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import LanguageSwitcher from "./LanguageSwitcher";
const links = [["/", "Home"], ["/oem-odm", "OEM / ODM"], ["/factory", "Factory"], ["/applications", "Applications"], ["/search", "Product Search"], ["/about", "About Us"], ["/resources", "Resources"]];
import type { CategoryGroup } from "@/lib/category-groups-shared";
import { isMenuHidden } from "@/lib/category-groups-shared";
export default function Header({ categories, groups = [] }: { categories: string[]; groups?: CategoryGroup[] }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const pathname = usePathname();
  const groupedNames = new Set(groups.flatMap(g => [g.name, ...g.children]));
  const standalone = categories.filter(name => !groupedNames.has(name) && !isMenuHidden(name));
  const categoryHref = (name: string) => `/products?category=${encodeURIComponent(name)}`;
  return <header className="site-header"><div className="container header-inner">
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
          <div className="mega-columns">
            {groups.length > 0 && <div className="mega-column mega-column-groups">
              <span className="mega-column-label">Featured collections</span>
              {groups.map(group => <div className="mega-group" key={group.slug}>
                <Link className="mega-group-title" href={categoryHref(group.name)}>{group.name}<ArrowRight size={14} aria-hidden="true"/></Link>
                <div className="mega-group-children">
                  {group.children.map(child => <Link key={child} href={categoryHref(child)}>{child}</Link>)}
                </div>
              </div>)}
            </div>}
            {standalone.length > 0 && <div className="mega-column mega-column-others">
              <span className="mega-column-label">More categories</span>
              <div className="mega-link-grid">
                {standalone.map(category => <Link key={category} href={categoryHref(category)}>{category}<ArrowRight size={13} aria-hidden="true"/></Link>)}
              </div>
            </div>}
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
        {groups.map(group => <div className="mobile-mega-group" key={group.slug}>
          <button type="button" className="mobile-group-toggle" aria-expanded={expanded === group.slug} onClick={() => setExpanded(expanded === group.slug ? null : group.slug)}>{group.name} <span>{expanded === group.slug ? "−" : "+"}</span></button>
          {expanded === group.slug && <div className="mobile-group-children">
            <Link href={categoryHref(group.name)} onClick={() => setOpen(false)}>All {group.name}</Link>
            {group.children.map(child => <Link key={child} href={categoryHref(child)} onClick={() => setOpen(false)}>{child}</Link>)}
          </div>}
        </div>)}
        {standalone.length > 0 && <span className="mobile-section-label">More categories</span>}
        {standalone.map(category => <Link key={category} href={categoryHref(category)} onClick={() => setOpen(false)}>{category}</Link>)}
      </div>
    ) : <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}</nav></header>;
}
