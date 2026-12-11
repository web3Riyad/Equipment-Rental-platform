"use client";

import React, { useState } from "react";
import { getAuthHeaders } from "../../../lib/auth-token";

interface OwnerAddEquipmentTabProps {
  owner: {
    name: string;
    email: string;
    image: string;
  };
  onAddSuccess: () => void;
  showToast: (type: "success" | "error", message: string) => void;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const CATEGORIES = [
  "Construction Equipment",
  "Photography Equipment",
  "Vehicles & Transportation",
  "Agriculture Equipment",
  "Electronics",
  "Event Equipment",
];

const RENTAL_TYPES = ["Daily", "Weekly", "Monthly"];
const CONDITIONS = ["Brand New", "Like New", "Good", "Fair"];

const OwnerAddEquipmentTab: React.FC<OwnerAddEquipmentTabProps> = ({
  owner,
  onAddSuccess,
  showToast,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState("");
  const [rentalPrice, setRentalPrice] = useState("");
  const [rentalType, setRentalType] = useState("Daily");
  const [availableQuantity, setAvailableQuantity] = useState("1");
  const [condition, setCondition] = useState("Good");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [image, setImage] = useState("");
  const [termsAndConditions, setTermsAndConditions] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      showToast(
        "error",
        "ImgBB API key not configured. Please paste an image URL below."
      );
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${apiKey}`,
        { method: "POST", body: formData }
      );
      const json = await res.json();
      if (!json.success || !json.data?.url) {
        throw new Error("Upload failed");
      }
      setImage(json.data.url);
      showToast("success", "Image uploaded to imgbb!");
    } catch {
      showToast("error", "Failed to upload image. You can paste a URL instead.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !location.trim() || !rentalPrice || !image.trim()) {
      showToast(
        "error",
        "Please fill in Equipment Name, Location, Rental Price, and Image."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const authHeaders = await getAuthHeaders(owner.email);
      const res = await fetch(`${API_BASE_URL}/api/equipment`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          category,
          location: location.trim(),
          rentalPrice: Number(rentalPrice),
          currency: "BDT",
          rentalType,
          availableQuantity: Number(availableQuantity) || 1,
          condition,
          brand: brand.trim(),
          model: model.trim(),
          image: image.trim(),
          termsAndConditions: termsAndConditions.trim(),
          owner,
        }),
      });

      if (!res.ok) throw new Error("Failed");

      showToast(
        "success",
        "Equipment added! Status is Pending admin approval."
      );
      setName("");
      setDescription("");
      setLocation("");
      setRentalPrice("");
      setAvailableQuantity("1");
      setBrand("");
      setModel("");
      setImage("");
      setTermsAndConditions("");
      onAddSuccess();
    } catch {
      showToast("error", "Could not add equipment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#FFF7ED]">
          Add Equipment
        </h2>
        <p className="mt-1 text-sm text-[#0F172A]/70 dark:text-slate-300">
          List a new item for rent. New listings start as{" "}
          <span className="font-semibold text-[#F97316]">Pending</span> until
          approved by an Admin.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-[#0F172A]/10 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#0F172A]"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="form-control">
            <label htmlFor="eq-name" className="label">
              <span className="label-text text-xs font-semibold">
                Equipment Name
              </span>
            </label>
            <input
              id="eq-name"
              type="text"
              placeholder="e.g. Sony A7 IV Mirrorless Kit"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="input input-bordered w-full text-sm focus:input-warning"
            />
          </div>

          <div className="form-control">
            <label htmlFor="eq-category" className="label">
              <span className="label-text text-xs font-semibold">Category</span>
            </label>
            <select
              id="eq-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="select select-bordered w-full text-sm focus:select-warning"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-control">
            <label htmlFor="eq-location" className="label">
              <span className="label-text text-xs font-semibold">Location</span>
            </label>
            <input
              id="eq-location"
              type="text"
              placeholder="e.g. Dhaka, Sylhet"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
              className="input input-bordered w-full text-sm focus:input-warning"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="form-control">
              <label htmlFor="eq-price" className="label">
                <span className="label-text text-xs font-semibold">
                  Rental Price (BDT)
                </span>
              </label>
              <input
                id="eq-price"
                type="number"
                min="1"
                placeholder="1500"
                value={rentalPrice}
                onChange={(e) => setRentalPrice(e.target.value)}
                required
                className="input input-bordered w-full text-sm focus:input-warning"
              />
            </div>

            <div className="form-control">
              <label htmlFor="eq-type" className="label">
                <span className="label-text text-xs font-semibold">
                  Rental Type
                </span>
              </label>
              <select
                id="eq-type"
                value={rentalType}
                onChange={(e) => setRentalType(e.target.value)}
                className="select select-bordered w-full text-sm focus:select-warning"
              >
                {RENTAL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-control">
            <label htmlFor="eq-qty" className="label">
              <span className="label-text text-xs font-semibold">
                Available Quantity
              </span>
            </label>
            <input
              id="eq-qty"
              type="number"
              min="1"
              value={availableQuantity}
              onChange={(e) => setAvailableQuantity(e.target.value)}
              required
              className="input input-bordered w-full text-sm focus:input-warning"
            />
          </div>

          <div className="form-control">
            <label htmlFor="eq-condition" className="label">
              <span className="label-text text-xs font-semibold">
                Equipment Condition
              </span>
            </label>
            <select
              id="eq-condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="select select-bordered w-full text-sm focus:select-warning"
            >
              {CONDITIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="form-control">
            <label htmlFor="eq-brand" className="label">
              <span className="label-text text-xs font-semibold">Brand</span>
            </label>
            <input
              id="eq-brand"
              type="text"
              placeholder="e.g. Caterpillar, Sony"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="input input-bordered w-full text-sm focus:input-warning"
            />
          </div>

          <div className="form-control">
            <label htmlFor="eq-model" className="label">
              <span className="label-text text-xs font-semibold">Model</span>
            </label>
            <input
              id="eq-model"
              type="text"
              placeholder="e.g. 302.7 / ILCE-7M4"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="input input-bordered w-full text-sm focus:input-warning"
            />
          </div>
        </div>

        {/* Image Upload (imgbb) or Direct URL */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="form-control">
            <label htmlFor="eq-file" className="label">
              <span className="label-text text-xs font-semibold">
                Upload Image (imgbb)
              </span>
            </label>
            <input
              id="eq-file"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={isUploading}
              className="file-input file-input-bordered w-full text-sm"
            />
          </div>

          <div className="form-control">
            <label htmlFor="eq-image-url" className="label">
              <span className="label-text text-xs font-semibold">
                Equipment Image URL
              </span>
            </label>
            <input
              id="eq-image-url"
              type="url"
              placeholder="https://i.ibb.co/..."
              value={image}
              onChange={(e) => setImage(e.target.value)}
              required
              className="input input-bordered w-full text-sm focus:input-warning"
            />
          </div>
        </div>

        <div className="form-control">
          <label htmlFor="eq-desc" className="label">
            <span className="label-text text-xs font-semibold">
              Description
            </span>
          </label>
          <textarea
            id="eq-desc"
            rows={3}
            placeholder="Describe specifications, included accessories, and usage..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="textarea textarea-bordered w-full text-sm focus:textarea-warning"
          />
        </div>

        <div className="form-control">
          <label htmlFor="eq-terms" className="label">
            <span className="label-text text-xs font-semibold">
              Rental Terms and Conditions
            </span>
          </label>
          <textarea
            id="eq-terms"
            rows={2}
            placeholder="e.g. Valid NID required at pickup. Return in original condition."
            value={termsAndConditions}
            onChange={(e) => setTermsAndConditions(e.target.value)}
            className="textarea textarea-bordered w-full text-sm focus:textarea-warning"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="rounded-xl bg-[#0F172A] px-6 py-3 text-sm font-semibold text-[#FFF7ED] shadow-sm transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] disabled:opacity-60 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-[#F97316] dark:hover:text-[#FFF7ED]"
        >
          {isSubmitting ? "Submitting..." : "Submit Equipment"}
        </button>
      </form>
    </div>
  );
};

export default OwnerAddEquipmentTab;
