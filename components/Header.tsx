"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PiMountainsDuotone, PiHeartFill } from "react-icons/pi";
import { FaMagnifyingGlass, FaMicrophoneLines } from "react-icons/fa6";
import { useLocale } from "@/components/LocaleProvider";
import { useVoiceInput } from "@/lib/useVoiceInput";

export default function Header() {
  const { t } = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentSearch = searchParams.get("search") ?? "";
  const [searchOpen, setSearchOpen] = useState(Boolean(currentSearch));
  const headerRef = useRef<HTMLElement>(null);

  function openLanguageSelector() {
    window.dispatchEvent(new CustomEvent("tipri:open-language-selector"));
  }

  function openSaved() {
    window.dispatchEvent(new CustomEvent("tipri:open-saved"));
  }

  function runSearch(value: string) {
    const search = value.trim();
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    const food = searchParams.get("food");
    if (food) params.set("food", food);
    const query = params.toString();
    router.push(query ? `/?${query}` : "/");
  }

  function handleSearch(formData: FormData) {
    runSearch(String(formData.get("search") ?? ""));
  }

  const voice = useVoiceInput({
    lang: "en-IN",
    onInterim: (heard) => {
      if (inputRef.current) inputRef.current.value = heard;
    },
    onResult: (spoken) => {
      const cleaned = spoken.replace(/[.。]+$/, "");
      if (inputRef.current) inputRef.current.value = cleaned;
      runSearch(cleaned);
    },
  });

  const headerLinks = [
    { href: "/explore", label: "Farming", search: "farming" },
    { href: "/explore", label: "Medicinal Plants", search: "medicinal" },
    { href: "/explore", label: "Nature & Environment", search: "nature" },
    { href: "/explore", label: "Elder Stories", search: "elder stories" },
  ];

  useEffect(() => {
    if (!searchOpen) return;
    function handleOutsidePointer(event: PointerEvent) {
      const target = event.target as Node | null;
      if (target && !headerRef.current?.contains(target)) setSearchOpen(false);
    }
    document.addEventListener("pointerdown", handleOutsidePointer);
    return () => document.removeEventListener("pointerdown", handleOutsidePointer);
  }, [searchOpen]);

  function toggleSearch() {
    setSearchOpen((open) => {
      if (!open) window.setTimeout(() => inputRef.current?.focus(), 0);
      return !open;
    });
  }

  return (
    <header ref={headerRef} className="tipri-photo-header">
      <div className="page">
        <div className="tipri-photo-brand-row">
          <div className="tipri-photo-brand-block">
            <Link href="/" className="tipri-photo-brand">TIPRI <span>AI</span></Link>
            <p>Ancient wisdom. New intelligence.</p>
          </div>

          <div className="tipri-photo-tool-actions" aria-label="Tipri tools">
            <button
              type="button"
              aria-label={searchOpen ? "Close search" : t("header.searchLabel")}
              title={searchOpen ? "Close search" : t("header.searchLabel")}
              onClick={toggleSearch}
              className="tipri-header-icon tipri-search-toggle"
            >
              <FaMagnifyingGlass className="size-5" aria-hidden />
            </button>
            <button type="button" aria-label={t("languageSelector.open")} onClick={openLanguageSelector} title={t("languageSelector.open")} className="tipri-header-icon">
              <PiMountainsDuotone className="size-5" aria-hidden />
            </button>
            <button type="button" aria-label={t("header.saved")} onClick={openSaved} title={t("header.saved")} className="tipri-header-icon">
              <PiHeartFill className="size-5" aria-hidden />
            </button>
          </div>
        </div>

        <nav aria-label="Tipri knowledge navigation" className="tipri-photo-links">
          {headerLinks.map((item) => (
            <Link
              key={item.label}
              href={item.search ? `/explore?q=${encodeURIComponent(item.search)}` : item.href}
              className="tipri-photo-link"
            >
              {item.label}
            </Link>
          ))}
          <Link href="/tipri" className="tipri-photo-ai-link">Ask TIPRI</Link>
        </nav>

        {searchOpen && (
          <div className="tipri-mobile-search-wrap">
            <form action={handleSearch} role="search" className="tipri-search">
              <FaMagnifyingGlass className="size-4 shrink-0" aria-hidden />
              <label htmlFor="search" className="sr-only">{t("header.searchLabel")}</label>
              <input id="search" ref={inputRef} key={currentSearch} type="search" name="search" defaultValue={currentSearch} autoComplete="off" placeholder={t("header.searchPlaceholder")} />
              <button type="button" onClick={voice.toggle} aria-label={voice.listening ? t("header.listening") : t("header.voiceSearch")} title={t("header.voiceSearch")} className={voice.listening ? "is-listening" : ""}>
                <FaMicrophoneLines className="size-4" aria-hidden />
              </button>
            </form>
          </div>
        )}

        <p role="status" aria-live="polite" className={`tipri-voice-status ${voice.listening || voice.error ? "" : "sr-only"}`}>
          {voice.listening ? t("header.listening") : voice.error}
        </p>
      </div>
    </header>
  );
}
