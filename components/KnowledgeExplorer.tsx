"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FaBookOpen, FaFlask, FaLeaf, FaSeedling, FaUtensils, FaMapLocationDot } from "react-icons/fa6";
import type { KnowledgeEntry } from "@/lib/knowledge";

const icons = {
  Plants: FaLeaf,
  Agriculture: FaSeedling,
  Food: FaUtensils,
  Culture: FaBookOpen,
  Science: FaFlask,
  Places: FaMapLocationDot,
};

export default function KnowledgeExplorer({
  search = "",
  entries = [],
  fullLibrary = false,
  compact = false,
}: {
  search?: string;
  entries?: KnowledgeEntry[];
  fullLibrary?: boolean;
  compact?: boolean;
}) {
  const [category, setCategory] = useState("All");

  const categories = ["All", ...Array.from(
    new Set(entries.map((e) => e.category?.name).filter(Boolean) as string[])
  )];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter(
      (entry) =>
        (category === "All" || entry.category?.name === category) &&
        (!q ||
          `${entry.title} ${entry.summary ?? ""} ${entry.knowledge_type} ${entry.category?.name ?? ""} ${entry.body ?? ""}`
            .toLowerCase()
            .includes(q)),
    );
  }, [entries, category, search]);

  const shown = compact ? filtered.slice(0, 6) : filtered;

  return (
    <section aria-labelledby="knowledge-heading" className={compact ? "mt-7" : "mt-9"}>
      {!compact && (
        <div className="editorial-heading">
          <div>
            <p className="editorial-kicker">The library</p>
            <h2 id="knowledge-heading">All available knowledge.</h2>
          </div>
          <p>Plants, crops, food, culture, language, places and research connections.</p>
        </div>
      )}

      <div
        role="group"
        aria-label="Knowledge categories"
        className="no-scrollbar mb-5 flex gap-2 overflow-x-auto border-b border-line pb-3 sm:flex-wrap"
      >
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={`shrink-0 px-1 py-2 text-sm font-semibold transition ${
              category === item
                ? "border-b-2 border-brand text-ink"
                : "text-muted hover:text-ink"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="border-y border-line py-10 text-center text-sm text-muted">
          No published knowledge entries match this search.
        </div>
      ) : (
        <div className="editorial-records">
          {shown.map((entry) => {
            const Icon =
              icons[entry.category?.name as keyof typeof icons] ?? FaBookOpen;

            return (
              <Link
                key={entry.id}
                href={`/explore/${entry.slug}`}
                className="editorial-record group"
              >
                <div className="editorial-record-icon" aria-hidden>
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="editorial-meta">
                    {entry.category?.name ?? entry.knowledge_type}
                    {entry.evidence_status ? ` · ${entry.evidence_status.replaceAll("_", " ")}` : ""}
                  </p>
                  <h3>{entry.title}</h3>
                  <p className="editorial-record-summary">
                    {entry.summary ?? entry.body}
                  </p>
                </div>
                <span className="editorial-arrow" aria-hidden>→</span>
              </Link>
            );
          })}
        </div>
      )}

      {compact && filtered.length > shown.length && (
        <div className="mt-6">
          <Link href="/explore" className="editorial-link">
            See all knowledge →
          </Link>
        </div>
      )}
    </section>
  );
}
