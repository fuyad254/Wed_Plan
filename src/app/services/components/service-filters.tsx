"use client";

import {
  ArrowUpDown,
  ChevronDown,
  Loader2,
  MapPin,
  Search,
  Tag,
  X,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from "react";

export type ServiceSort = "" | "price-asc" | "price-desc";

export type ServiceFilterState = {
  search: string;
  category: string;
  location: string;
  sort: ServiceSort;
};

const initialFilters: ServiceFilterState = {
  search: "",
  category: "",
  location: "",
  sort: "",
};

// Fixed category list so the options never change as services are filtered out.
export const categoryOptions = [
  { value: "photography-videography", label: "Photography & Videography" },
  { value: "wedding-venues", label: "Wedding Venues" },
  { value: "decoration-florist", label: "Decoration & Florist" },
  { value: "catering-services", label: "Catering Services" },
  { value: "makeup-styling", label: "Makeup & Styling" },
  { value: "wedding-fashion", label: "Wedding Fashion" },
];

const sortOptions: { value: ServiceSort; label: string }[] = [
  { value: "", label: "Recommended" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

const TEXT_DEBOUNCE_MS = 400;

const fieldClass =
  "h-12 w-full appearance-none rounded-xl border border-[#E5E2D5] bg-[#FBFAF4] pl-10 pr-9 text-sm font-medium text-[#344B3D] outline-none transition-colors duration-200 placeholder:text-[#9A9D92] focus:border-[#B89A62] focus:bg-white focus:ring-2 focus:ring-[#B89A62]/20";

const labelClass =
  "mb-1.5 block text-[11px] font-semibold uppercase tracking-[1.5px] text-[#8A8D82]";

const readFilters = (params: URLSearchParams): ServiceFilterState => {
  const sort = params.get("sort");

  return {
    search: params.get("search") ?? "",
    category: params.get("category") ?? "",
    location: params.get("location") ?? "",
    sort: sort === "price-asc" || sort === "price-desc" ? sort : "",
  };
};

const isSameFilters = (a: ServiceFilterState, b: ServiceFilterState) =>
  a.search === b.search &&
  a.category === b.category &&
  a.location === b.location &&
  a.sort === b.sort;

const buildQuery = (filters: ServiceFilterState) => {
  const params = new URLSearchParams();
  const search = filters.search.trim();
  const location = filters.location.trim();

  if (search) params.set("search", search);
  if (filters.category) params.set("category", filters.category);
  if (location) params.set("location", location);
  if (filters.sort) params.set("sort", filters.sort);

  return params.toString();
};

type ServiceFiltersProps = {
  total: number;
};

const ServiceFilters = ({ total }: ServiceFiltersProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();

  const [filters, setFilters] = useState<ServiceFilterState>(() =>
    readFilters(new URLSearchParams(paramsKey)),
  );
  const [debounceMs, setDebounceMs] = useState(0);
  const [isPending, startTransition] = useTransition();
  const lastRequestedQuery = useRef<string | null>(null);

  // Pull the filters back into the inputs when the URL changes from somewhere
  // else (browser back/forward, a shared link, etc.).
  useEffect(() => {
    if (lastRequestedQuery.current !== null) {
      // This URL change came from this form; keep the local state as-is so
      // anything typed while the navigation was in flight is not lost.
      lastRequestedQuery.current = null;
      return;
    }

    const fromUrl = readFilters(new URLSearchParams(paramsKey));
    setFilters((previous) =>
      isSameFilters(previous, fromUrl) ? previous : fromUrl,
    );
  }, [paramsKey]);

  // Push filter changes into the URL automatically. There is no submit button:
  // selects apply right away and text fields wait for a short typing pause.
  useEffect(() => {
    const timer = setTimeout(() => {
      const nextQuery = buildQuery(filters);
      // Normalize first so `%20` and `+` (or param order) don't trigger a
      // pointless navigation.
      const currentQuery = new URLSearchParams(
        window.location.search,
      ).toString();

      if (nextQuery === currentQuery) return;

      lastRequestedQuery.current = nextQuery;
      startTransition(() => {
        router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
          scroll: false,
        });
      });
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [filters, debounceMs, pathname, router]);

  const update =
    (key: keyof ServiceFilterState) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = event.target.value;
      const isTextField = key === "search" || key === "location";

      setDebounceMs(isTextField ? TEXT_DEBOUNCE_MS : 0);
      setFilters((previous) => ({ ...previous, [key]: value }));
    };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  const handleReset = () => {
    setDebounceMs(0);
    setFilters(initialFilters);
  };

  const hasActiveFilters = Object.values(filters).some(Boolean);

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#E5E2D5] bg-white/95 p-4 shadow-[0_18px_40px_-24px_rgba(52,75,61,0.35)] backdrop-blur sm:p-5"
      aria-busy={isPending}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        {/* Search */}
        <div className="lg:col-span-6">
          <label htmlFor="service-search" className={labelClass}>
            Search
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8D82]" />
            <input
              id="service-search"
              name="search"
              type="search"
              value={filters.search}
              onChange={update("search")}
              placeholder="Search services or vendors..."
              className={fieldClass}
            />
          </div>
        </div>

        {/* Location */}
        <div className="lg:col-span-6">
          <label htmlFor="service-location" className={labelClass}>
            Location
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B89A62]" />
            <input
              id="service-location"
              name="location"
              type="search"
              value={filters.location}
              onChange={update("location")}
              placeholder="City or area..."
              className={fieldClass}
            />
          </div>
        </div>

        {/* Category */}
        <div className="lg:col-span-6">
          <label htmlFor="service-category" className={labelClass}>
            Category
          </label>
          <div className="relative">
            <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B89A62]" />
            <select
              id="service-category"
              name="category"
              value={filters.category}
              onChange={update("category")}
              className={fieldClass}
            >
              <option value="">All categories</option>
              {categoryOptions.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8D82]" />
          </div>
        </div>

        {/* Sort by price */}
        <div className="lg:col-span-6">
          <label htmlFor="service-sort" className={labelClass}>
            Sort by price
          </label>
          <div className="relative">
            <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B89A62]" />
            <select
              id="service-sort"
              name="sort"
              value={filters.sort}
              onChange={update("sort")}
              className={fieldClass}
            >
              {sortOptions.map((option) => (
                <option key={option.label} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8D82]" />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEAE1] pt-3">
        <p className="flex items-center gap-2 text-xs font-medium text-[#777A6D]">
          {isPending ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#B89A62]" />
              Updating results...
            </>
          ) : (
            <>
              Showing{" "}
              <span className="font-semibold text-[#344B3D]">{total}</span>{" "}
              {total === 1 ? "service" : "services"}
            </>
          )}
        </p>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#526B5A] transition-colors duration-200 hover:bg-[#EAEDE5]"
          >
            <X className="h-3.5 w-3.5" />
            Clear all filters
          </button>
        ) : null}
      </div>
    </form>
  );
};

export default ServiceFilters;
