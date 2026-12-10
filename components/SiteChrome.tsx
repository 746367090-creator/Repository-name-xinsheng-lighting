"use client";
import{usePathname}from"next/navigation";import Header from"./Header";import Footer from"./Footer";
import type { CategoryGroup } from "@/lib/category-groups-shared";
export default function SiteChrome({children,categories,groups=[]}:{children:React.ReactNode;categories:string[];groups?:CategoryGroup[]}){const path=usePathname();if(path.startsWith("/admin"))return <>{children}</>;return <><div className="tech-bg"/><Header categories={categories} groups={groups}/><main>{children}</main><Footer/></>}
