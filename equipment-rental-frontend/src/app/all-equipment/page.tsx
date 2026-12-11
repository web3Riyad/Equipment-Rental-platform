"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useSession } from "../../../lib/auth-client";
import EquipmentCard, {
  EquipmentItem,
} from "../../component/featured/EquipmentCard";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const CATEGORIES = [
  "All",
  "Construction Equipment",
  "Photography Equipment",
  "Vehicles & Transportation",
  "Agriculture Equipment",
  "Electronics",
  "Event Equipment",
];

const RENTAL_TYPES = ["All", "Daily", "Weekly", "Monthly"];

const ITEMS_PER_PAGE = 9;

const AllEquipmentContent: React.FC = () => {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const { data: session } = useSession();
  const isLoggedIn = Boolean(session?.user);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState(
    CATEGORIES.includes(initialCategory) ? initialCategory : "All"
  );
  const [rentalType, setRentalType] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [availability, setAvailability] = useState("all");
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<EquipmentItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch from backend with server-side search, filters, sorting & pagination
  useEffect(() => {
    let isMounted = true;

    const fetchEquipment = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const params = new URLSearchParams();
        if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
        if (category !== "All") params.set("category", category);
        if (rentalType !== "All") params.set("rentalType", rentalType);
        if (minPrice.trim()) params.set("minPrice", minPrice.trim());
        if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
        if (availability !== "all") params.set("availability", availability);
        params.set("sort", sort);
        params.set("page", String(page));
        params.set("limit", String(ITEMS_PER_PAGE));

        const res = await fetch(
          `${API_BASE_URL}/api/equipment?${params.toString()}`
        );
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }
        const json = await res.json();

        if (isMounted) {
          setItems(Array.isArray(json.data) ? json.data : []);
          setTotal(typeof json.total === "number" ? json.total : 0);
          setTotalPages(
            typeof json.totalPages === "number" ? json.totalPages : 1
          );
        }
      } catch (err) {
        console.error("Failed to fetch equipment:", err);
        if (isMounted) {
          setError("Unable to load equipment right now. Please try again.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchEquipment();
    return () => {
      isMounted = false;
    };
  }, [
    debouncedSearch,
    category,
    rentalType,
    minPrice,
    maxPrice,
    availability,
    sort,
    page,
  ]);

  const handleResetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory("All");
    setRentalType("All");
    setMinPrice("");
    setMaxPrice("");
    setAvailability("all");
    setSort("recent");
    setPage(1);
  };

  return (
    <main className="flex-1">
      {/* Page Header */}
      <section className="relative overflow-hidden bg-[#0F172A] py-14 text-[#FFF7ED] sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-1/4 h-72 w-72 rounded-full bg-[#F59E0B]/15 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-2 inline-flex items-center gap-2">
              <span className="h-0.5 w-6 rounded-full bg-[#F97316]" />
              <span className="text-xs font-semibold tracking-[0.2em] text-[#F59E0B] uppercase">
                EQUIPMENT CATALOG
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#FFF7ED] sm:text-4xl">
              All Approved Equipment
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
              Search, filter, and compare verified rental equipment across all
              categories and locations.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filters & Grid */}
      <section className="bg-[#FFF7ED] py-12 text-[#0F172A] transition-colors sm:py-16 dark:bg-[#0B1120] dark:text-[#FFF7ED]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Search & Filter Panel */}
          <div className="mb-8 rounded-2xl border border-[#0F172A]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
              {/* Search by Name / Location / Category */}
              <div className="lg:col-span-2">
                <label
                  htmlFor="equipment-search"
                  className="mb-1.5 block text-xs font-semibold text-[#0F172A]/75 dark:text-slate-300"
                >
                  Search (Name or Location)
                </label>
                <input
                  id="equipment-search"
                  type="text"
                  placeholder="e.g. Excavator, Camera, Dhaka..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input input-bordered w-full text-sm focus:input-warning"
                />
              </div>

              {/* Category Filter */}
              <div>
                <label
                  htmlFor="category-filter"
                  className="mb-1.5 block text-xs font-semibold text-[#0F172A]/75 dark:text-slate-300"
                >
                  Category
                </label>
                <select
                  id="category-filter"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(1);
                  }}
                  className="select select-bordered w-full text-sm focus:select-warning"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Rental Type Filter */}
              <div>
                <label
                  htmlFor="rental-type-filter"
                  className="mb-1.5 block text-xs font-semibold text-[#0F172A]/75 dark:text-slate-300"
                >
                  Rental Type
                </label>
                <select
                  id="rental-type-filter"
                  value={rentalType}
                  onChange={(e) => {
                    setRentalType(e.target.value);
                    setPage(1);
                  }}
                  className="select select-bordered w-full text-sm focus:select-warning"
                >
                  {RENTAL_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Availability Filter */}
              <div>
                <label
                  htmlFor="availability-filter"
                  className="mb-1.5 block text-xs font-semibold text-[#0F172A]/75 dark:text-slate-300"
                >
                  Availability
                </label>
                <select
                  id="availability-filter"
                  value={availability}
                  onChange={(e) => {
                    setAvailability(e.target.value);
                    setPage(1);
                  }}
                  className="select select-bordered w-full text-sm focus:select-warning"
                >
                  <option value="all">All Status</option>
                  <option value="available">Available Only</option>
                  <option value="unavailable">Unavailable</option>
                </select>
              </div>

              {/* Sort */}
              <div>
                <label
                  htmlFor="sort-filter"
                  className="mb-1.5 block text-xs font-semibold text-[#0F172A]/75 dark:text-slate-300"
                >
                  Sort By
                </label>
                <select
                  id="sort-filter"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                  className="select select-bordered w-full text-sm focus:select-warning"
                >
                  <option value="recent">Recently Added</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Price Range & Reset */}
            <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-[#0F172A]/10 pt-4 dark:border-white/10">
              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <label
                    htmlFor="min-price"
                    className="mb-1 block text-xs font-semibold text-[#0F172A]/75 dark:text-slate-300"
                  >
                    Min Price
                  </label>
                  <input
                    id="min-price"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value);
                      setPage(1);
                    }}
                    className="input input-bordered input-sm w-32 focus:input-warning"
                  />
                </div>
                <div>
                  <label
                    htmlFor="max-price"
                    className="mb-1 block text-xs font-semibold text-[#0F172A]/75 dark:text-slate-300"
                  >
                    Max Price
                  </label>
                  <input
                    id="max-price"
                    type="number"
                    min="0"
                    placeholder="50000"
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setPage(1);
                    }}
                    className="input input-bordered input-sm w-32 focus:input-warning"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-xs font-medium text-[#0F172A]/70 dark:text-slate-300">
                  {total} {total === 1 ? "item" : "items"} found
                </span>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-xl border border-[#0F172A]/15 px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#0F172A] dark:border-white/15 dark:text-[#FFF7ED] dark:hover:border-[#F59E0B] dark:hover:text-[#0F172A]"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          </div>

          {/* Loading Skeleton */}
          {isLoading && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: ITEMS_PER_PAGE }).map((_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-[#0F172A]/10 bg-white dark:border-white/10 dark:bg-[#0F172A]"
                >
                  <div className="skeleton aspect-[16/10] w-full rounded-none" />
                  <div className="space-y-3 p-5">
                    <div className="skeleton h-4 w-1/3" />
                    <div className="skeleton h-5 w-3/4" />
                    <div className="skeleton h-4 w-full" />
                    <div className="flex items-center justify-between pt-3">
                      <div className="skeleton h-6 w-24" />
                      <div className="skeleton h-9 w-28 rounded-xl" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {!isLoading && error && (
            <div
              role="alert"
              className="rounded-2xl border border-error/30 bg-error/10 p-6 text-center text-sm text-error"
            >
              {error}
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !error && items.length === 0 && (
            <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-12 text-center shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
              <p className="text-lg font-bold">No matching equipment found</p>
              <p className="mt-1 text-sm text-[#0F172A]/70 dark:text-slate-300">
                Try adjusting your search keywords or clearing your active
                filters.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-[#FFF7ED] transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] dark:bg-[#F59E0B] dark:text-[#0F172A]"
              >
                Clear All Filters
              </button>
            </div>
          )}

          {/* 3-Column Equipment Grid */}
          {!isLoading && !error && items.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {items.map((item, idx) => (
                  <EquipmentCard
                    key={item._id}
                    item={item}
                    index={idx}
                    isLoggedIn={isLoggedIn}
                  />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-xl border border-[#0F172A]/15 bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#F59E0B] disabled:opacity-40 dark:border-white/15 dark:bg-[#0F172A] dark:text-[#FFF7ED]"
                  >
                    Previous
                  </button>

                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    const active = pageNum === page;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setPage(pageNum)}
                        className={`h-10 w-10 rounded-xl text-sm font-semibold transition-colors ${
                          active
                            ? "bg-[#F59E0B] text-[#0F172A]"
                            : "border border-[#0F172A]/15 bg-white text-[#0F172A] hover:border-[#F59E0B] dark:border-white/15 dark:bg-[#0F172A] dark:text-[#FFF7ED]"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-xl border border-[#0F172A]/15 bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#F59E0B] disabled:opacity-40 dark:border-white/15 dark:bg-[#0F172A] dark:text-[#FFF7ED]"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
};

const AllEquipmentPage = () => {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center bg-[#FFF7ED] py-20 dark:bg-[#0B1120]">
          <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
        </div>
      }
    >
      <AllEquipmentContent />
    </Suspense>
  );
};

export default AllEquipmentPage;
