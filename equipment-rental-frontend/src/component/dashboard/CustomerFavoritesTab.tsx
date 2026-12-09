"use client";

import React from "react";
import Link from "next/link";

export interface FavoriteItem {
  _id: string;
  equipmentId: string;
  equipmentName: string;
  category?: string;
  location?: string;
  rentalPrice?: number;
  currency?: string;
  rentalType?: string;
}

interface CustomerFavoritesTabProps {
  favorites: FavoriteItem[];
  isLoading: boolean;
  error: string | null;
  removingId: string | null;
  onRemoveFavorite: (id: string) => void;
}

const CustomerFavoritesTab: React.FC<CustomerFavoritesTabProps> = ({
  favorites,
  isLoading,
  error,
  removingId,
  onRemoveFavorite,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#FFF7ED]">
          Favorites
        </h2>
        <p className="mt-1 text-sm text-[#0F172A]/70 dark:text-slate-300">
          Saved equipment items you want to rent later.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center rounded-2xl border border-[#0F172A]/10 bg-white p-12 dark:border-white/10 dark:bg-[#0F172A]">
          <span className="loading loading-spinner loading-md text-[#F59E0B]" />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-error/30 bg-error/10 p-6 text-sm text-error"
        >
          {error}
        </div>
      ) : favorites.length === 0 ? (
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-10 text-center dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-sm text-[#0F172A]/70 dark:text-slate-300">
            No favorite equipment saved yet.
          </p>
          <Link
            href="/all-equipment"
            className="mt-4 inline-block rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-[#FFF7ED] hover:bg-[#F59E0B] hover:text-[#0F172A] dark:bg-[#F59E0B] dark:text-[#0F172A]"
          >
            Browse Equipment
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#0F172A]/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <table className="table w-full text-sm">
            <thead className="bg-[#0F172A] text-xs tracking-wider text-[#FFF7ED] uppercase">
              <tr>
                <th>Equipment Name</th>
                <th>Category</th>
                <th>Location</th>
                <th>Rental Price</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {favorites.map((fav) => (
                <tr
                  key={fav._id}
                  className="border-b border-[#0F172A]/10 hover:bg-[#FFF7ED]/60 dark:border-white/10 dark:hover:bg-white/5"
                >
                  <td className="font-semibold text-[#0F172A] dark:text-[#FFF7ED]">
                    {fav.equipmentName}
                  </td>
                  <td>{fav.category || "—"}</td>
                  <td>{fav.location || "—"}</td>
                  <td className="font-bold">
                    {fav.rentalPrice
                      ? `${fav.currency || "BDT"} ${Number(
                          fav.rentalPrice
                        ).toLocaleString()} / ${fav.rentalType || "Daily"}`
                      : "—"}
                  </td>
                  <td className="text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/equipment/${fav.equipmentId}`}
                        className="rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-[#FFF7ED] transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                      >
                        View Details
                      </Link>
                      <button
                        type="button"
                        disabled={removingId === fav._id}
                        onClick={() => onRemoveFavorite(fav._id)}
                        className="rounded-lg border border-rose-500/35 px-3 py-1.5 text-xs font-semibold text-rose-500 transition-colors hover:bg-rose-500 hover:text-white disabled:opacity-50"
                      >
                        {removingId === fav._id
                          ? "Removing..."
                          : "Remove Favorite"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CustomerFavoritesTab;
