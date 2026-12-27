"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AudioLines, ArrowLeft, LayoutDashboard, History, Plus } from "lucide-react";
import { ThemeToggle } from "@/components/theme";
import { cn } from "@/lib/utils";
export { ThemeToggle };
export function Logo({ className = "" }: { className?: string }) {
  return <Link href="/" className={cn("studio-logo", className)} aria-label="InterVue AI home"><span><AudioLines size={21} /></span><b>InterVue <em>AI</em></b></Link>;
}
export function SiteNav({ backHref }: { backHref?: string }) {
  const path = usePathname();
  return <header className="studio-nav"><div className="studio-nav-inner">
    {backHref && <Link className="nav-icon" href={backHref} aria-label="Go back"><ArrowLeft size={17}/></Link>}
    <Logo />
    <nav aria-label="Main navigation" className="studio-nav-links">
      <Link href="/dashboard" aria-current={path === "/dashboard" ? "page" : undefined}><LayoutDashboard size={16}/><span>Dashboard</span></Link>
      <Link href="/history" aria-current={path === "/history" ? "page" : undefined}><History size={16}/><span>History</span></Link>
    </nav>
    <ThemeToggle /><Link href="/setup" className="nav-start"><Plus size={16}/><span>New interview</span></Link>
  </div></header>;
}
