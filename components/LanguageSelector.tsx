"use client";

import { useEffect, useState } from "react";
import { FaCheck, FaXmark } from "react-icons/fa6";
import { PiMountainsDuotone } from "react-icons/pi";
import { useLocale } from "@/components/LocaleProvider";
import { localLanguages } from "@/lib/i18n/messages";

export default function LanguageSelector() {
  const { language, setLanguage, t } = useLocale();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const openSelector = () => setOpen(true);
    window.addEventListener("tipri:open-language-selector", openSelector);
    return () => window.removeEventListener("tipri:open-language-selector", openSelector);
  }, []);

  return (
    <div className={`fixed inset-0 tipri-sheet-layer transition ${open ? "pointer-events-auto" : "pointer-events-none"}`} aria-hidden={!open}>
      <button
        type="button"
        aria-label={t("languageSelector.close")}
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-ink/30 backdrop-blur-[2px] transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="language-selector-title"
        className={`absolute bottom-0 left-0 right-0 rounded-t-[2rem] bg-surface shadow-2xl transition-transform duration-300 lg:bottom-6 lg:left-1/2 lg:right-auto lg:w-[min(30rem,calc(100%-3rem))] lg:-translate-x-1/2 lg:rounded-[2rem] ${open ? "translate-y-0" : "translate-y-full lg:translate-y-[120%]"}`}
      >
        <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="grid size-12 place-items-center rounded-2xl bg-brand-gradient text-surface shadow-sm">
                <PiMountainsDuotone className="size-7" aria-hidden />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Tipri</p>
                <h2 id="language-selector-title" className="text-xl font-bold text-ink">{t("languageSelector.title")}</h2>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label={t("languageSelector.close")} className="grid size-11 place-items-center rounded-full bg-ink/5 text-ink">
              <FaXmark aria-hidden />
            </button>
          </div>

          <p className="mt-4 text-sm leading-6 text-muted">{t("languageSelector.hint")}</p>

          <div role="radiogroup" aria-label={t("languageSelector.language")} className="mt-5 space-y-2">
            {localLanguages.map((item) => {
              const selected = item.available && item.id === language;
              const supported = item.available && (item.id === "english" || item.id === "khasi");
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={!supported}
                  onClick={() => {
                    if (supported) {
                      setLanguage(item.id as "english" | "khasi");
                      setOpen(false);
                    }
                  }}
                  className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 text-left font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${selected ? "border-brand bg-brand/10 text-ink" : "border-line text-ink hover:bg-ink/5"}`}
                >
                  <span>
                    {item.name}
                    {item.native && <span className="ml-2 text-sm text-muted">{item.native}</span>}
                  </span>
                  <span className="text-xs text-muted">
                    {selected ? <FaCheck className="size-4 text-brand" aria-label={t("languageSelector.current")} /> : supported ? "" : t("languageSelector.comingSoon")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
