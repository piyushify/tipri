"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { FaBookOpen, FaCamera, FaBookmark, FaCircleUser, FaGlobe, FaHouse, FaLeaf, FaMicrophone, FaMoon, FaPlus, FaSeedling, FaSun, FaWandMagicSparkles } from "react-icons/fa6";
import LanguageSelector from "@/components/LanguageSelector";
import SavedPlaces from "@/components/SavedPlaces";
import { useVoiceInput } from "@/lib/useVoiceInput";
import { T } from "@/components/LocaleProvider";
import KhasiUiTranslator from "@/components/KhasiUiTranslator";

const AUTH_ROUTES = ["/signin", "/signup", "/forgot-password", "/reset-password"];

const items = [
  ["/", "Home", FaHouse],
  ["/scan", "Scan", FaCamera],
  ["/tipri", "Ask Tipri", FaWandMagicSparkles],
  ["/contribute", "Contribute", FaPlus],
  ["/profile", "Profile", FaCircleUser],
] as const;

function active(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  const base = href.split("?")[0];
  return pathname === base || pathname.startsWith(base + "/");
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuth = AUTH_ROUTES.includes(pathname);
  const [dark, setDark] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const voice = useVoiceInput({ lang: "en-IN", onInterim: (heard) => { if (searchRef.current) searchRef.current.value = heard; }, onResult: (heard) => { if (searchRef.current) searchRef.current.value = heard; window.location.href = `/explore?q=${encodeURIComponent(heard)}`; } });

  useEffect(() => {
    const saved = localStorage.getItem("tipri-dark") === "1";
    setDark(saved);
    document.body.classList.toggle("dark", saved);
  }, []);

  function toggleDark() {
    const next = !dark;
    setDark(next);
    localStorage.setItem("tipri-dark", next ? "1" : "0");
    document.body.classList.toggle("dark", next);
  }

  if (isAuth) return <><KhasiUiTranslator />{children}</>;

  const nav = () => {
    return items.map(([href, label, Icon]) => (
      <Link key={label} href={href} aria-current={active(pathname, href) ? "page" : undefined} className={active(pathname, href) ? "active" : ""}>
        <Icon aria-hidden />
        <span>{label}</span>
      </Link>
    ));
  };

  return (
    <>
      <KhasiUiTranslator />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[500] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:shadow-lg"><T k="nav.skip" /></a>

      <aside className="tipri-sidebar" aria-label="Primary navigation">
        <Link href="/" className="tipri-logo">
          <span className="tipri-logo-mark"><FaLeaf /></span>
          <span><span className="tipri-logo-title">TIPRI AI</span><span className="tipri-logo-subtitle">ANCIENT WISDOM • NEW INTELLIGENCE</span></span>
        </Link>
        <nav className="tipri-side-menu">{items.map(([href,label,Icon]) => (
          <Link key={label} href={href} aria-current={active(pathname, href) ? "page" : undefined} className={`tipri-side-link ${active(pathname, href) ? "active" : ""}`}>
            <Icon className="size-4 shrink-0" aria-hidden /><span>{label}</span>
          </Link>
        ))}</nav>
        <div className="tipri-side-bottom">
          <div className="tipri-side-info"><h3><FaLeaf className="mr-1 inline text-brand" /> Be a Knowledge Keeper</h3><p>Help preserve Meghalaya's indigenous knowledge for future generations.</p></div>
          <button type="button" className="tipri-side-link" onClick={toggleDark}>
            {dark ? <FaSun className="size-4" /> : <FaMoon className="size-4" />}<span>{dark ? "Light Mode" : "Dark Mode"}</span>
          </button>
        </div>
      </aside>

      <div className="tipri-main-shell">
        <header className="tipri-topbar">
          <div className="tipri-mobile-logo">
            <span className="tipri-mobile-logo-mark"><FaLeaf /></span>
            <span><strong>TIPRI AI</strong><small>ANCIENT WISDOM • NEW INTELLIGENCE</small></span>
          </div>
          <div className="tipri-top-search">
            <FaBookOpen className="size-4 shrink-0" />
            <input ref={searchRef} aria-label="Search knowledge" placeholder="Search plants, farming, stories..." onKeyDown={(e) => {
              if (e.key === "Enter") window.location.href = `/explore?q=${encodeURIComponent(e.currentTarget.value)}`;
            }} />
            <button type="button" aria-label="Voice search" title={voice.listening ? "Listening…" : "Voice search"} onClick={voice.toggle} className={`grid size-9 place-items-center rounded-[10px] bg-green-light text-brand ${voice.listening ? "animate-pulse" : ""}`}><FaMicrophone /></button>
          </div>
          <div className="tipri-top-actions">
            <button type="button" className="tipri-icon-btn language-btn" aria-label="Language" onClick={() => window.dispatchEvent(new CustomEvent("tipri:open-language-selector"))}><FaGlobe /></button>
            <button type="button" className="tipri-icon-btn" aria-label="Saved knowledge" onClick={() => window.dispatchEvent(new CustomEvent("tipri:open-saved"))}><FaBookmark /></button>
          </div>
        </header>
        <div>{children}</div>
      </div>

      <nav className="tipri-mobile-nav" aria-label="Primary navigation">{nav()}</nav>
      <LanguageSelector />
      <SavedPlaces />
    </>
  );
}
