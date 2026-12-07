import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { api } from "../lib/api";

type SearchItem = {
  id: number;
  name: string;
};

type SearchResults = {
  organizations: SearchItem[];
  contacts: SearchItem[];
  deals: SearchItem[];
};

const EMPTY_RESULTS: SearchResults = {
  organizations: [],
  contacts: [],
  deals: [],
};

const GROUPS: { key: keyof SearchResults; label: string; basePath: string }[] = [
  { key: "organizations", label: "Organizations", basePath: "/organizations" },
  { key: "contacts", label: "Contacts", basePath: "/contacts" },
  { key: "deals", label: "Deals", basePath: "/deals" },
];

export function GlobalSearch() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults>(EMPTY_RESULTS);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function handleMouseDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const data = await api<SearchResults>(`/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        setResults(data);
        setLoading(false);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setResults(EMPTY_RESULTS);
        setLoading(false);
      }
    }, 150);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function handleSelect(path: string) {
    setOpen(false);
    setQuery("");
    setResults(EMPTY_RESULTS);
    navigate(path);
  }

  const hasResults = GROUPS.some(({ key }) => results[key].length > 0);
  const showDropdown = open && query.trim().length > 0;

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <Search size={15} aria-hidden="true" className="pointer-events-none absolute left-2.5 text-muted" />
        <input
          type="search"
          aria-label="Search"
          placeholder="Search…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (query.trim()) setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          className="h-9 w-56 rounded-control bg-page pr-3 pl-8 text-sm text-ink placeholder:text-muted focus:ring-2 focus:ring-cerulean focus:outline-none"
        />
      </div>

      {showDropdown && (
        <div
          role="region"
          aria-label="Search results"
          className="border-grid absolute top-full right-0 z-50 mt-1.5 max-h-96 w-80 overflow-y-auto rounded-panel border bg-panel p-2 shadow-lg"
        >
          {loading && !hasResults ? (
            <p className="px-2.5 py-2 text-sm text-muted">Searching…</p>
          ) : !hasResults ? (
            <p className="px-2.5 py-2 text-sm text-muted">No matches</p>
          ) : (
            <div className="flex flex-col gap-2">
              {GROUPS.map(({ key, label, basePath }) => {
                const items = results[key];
                if (items.length === 0) return null;
                return (
                  <div key={key}>
                    <div className="px-2.5 py-1 text-xs font-semibold tracking-wide text-muted uppercase">{label}</div>
                    <ul className="flex flex-col gap-0.5">
                      {items.map((item) => (
                        <li key={`${key}-${item.id}`}>
                          <button
                            type="button"
                            onClick={() => handleSelect(`${basePath}/${item.id}`)}
                            className="w-full rounded-control px-2.5 py-1.5 text-left text-sm text-ink hover:bg-page"
                          >
                            {item.name}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
