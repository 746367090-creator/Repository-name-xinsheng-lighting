"use client";
import{usePathname}from"next/navigation";import Header from"./Header";import Footer from"./Footer";
import type { CategoryGroup } from "@/lib/category-groups-shared";
export type MenuTreeItem = { name: string; children: string[] };
export default function SiteChrome({children,categories,groups=[],menuTree=[]}:{children:React.ReactNode;categories:string[];groups?:CategoryGroup[];menuTree?:MenuTreeItem[]}){const path=usePathname();if(path.startsWith("/admin"))return <>{children}</>;return <><div className="tech-bg"/><Header categories={categories} groups={groups} menuTree={menuTree}/><main>{children}</main><Footer/></>}
