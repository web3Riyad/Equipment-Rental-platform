"use client";

import React, { useState } from "react";

export interface UserProfileData {
  name: string;
  email: string;
  image: string;
  phone: string;
  address: string;
}

interface CustomerProfileTabProps {
  profile: UserProfileData;
  onSaveProfile: (updated: UserProfileData) => Promise<void>;
}

const CustomerProfileTab: React.FC<CustomerProfileTabProps> = ({
  profile,
  onSaveProfile,
}) => {
  const [name, setName] = useState(profile.name);
  const [image, setImage] = useState(profile.image);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(profile.address);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSaveProfile({
        name: name.trim(),
        email: profile.email,
        image: image.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#FFF7ED]">
          My Profile
        </h2>
        <p className="mt-1 text-sm text-[#0F172A]/70 dark:text-slate-300">
          View and update your personal contact and delivery information.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-[#0F172A]/10 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#0F172A]"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="form-control">
            <label htmlFor="profile-name" className="label">
              <span className="label-text font-medium">Name</span>
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={isSaving}
              className="input input-bordered w-full focus:input-warning"
            />
          </div>

          <div className="form-control">
            <label htmlFor="profile-email" className="label">
              <span className="label-text font-medium">Email</span>
            </label>
            <input
              id="profile-email"
              type="email"
              value={profile.email}
              disabled
              className="input input-bordered w-full opacity-70"
            />
          </div>

          <div className="form-control">
            <label htmlFor="profile-phone" className="label">
              <span className="label-text font-medium">Phone Number</span>
            </label>
            <input
              id="profile-phone"
              type="tel"
              placeholder="+880 1700-000000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={isSaving}
              className="input input-bordered w-full focus:input-warning"
            />
          </div>

          <div className="form-control">
            <label htmlFor="profile-image" className="label">
              <span className="label-text font-medium">Profile Image URL</span>
            </label>
            <input
              id="profile-image"
              type="url"
              placeholder="https://i.ibb.co/..."
              value={image}
              onChange={(e) => setImage(e.target.value)}
              disabled={isSaving}
              className="input input-bordered w-full focus:input-warning"
            />
          </div>
        </div>

        <div className="form-control">
          <label htmlFor="profile-address" className="label">
            <span className="label-text font-medium">Address</span>
          </label>
          <textarea
            id="profile-address"
            rows={3}
            placeholder="House, Road, Area, City"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            disabled={isSaving}
            className="textarea textarea-bordered w-full focus:textarea-warning"
          />
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl bg-[#0F172A] px-6 py-3 text-sm font-semibold text-[#FFF7ED] shadow-sm transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] disabled:opacity-60 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-[#F97316] dark:hover:text-[#FFF7ED]"
        >
          {isSaving ? "Saving..." : "Update Profile"}
        </button>
      </form>
    </div>
  );
};

export default CustomerProfileTab;
