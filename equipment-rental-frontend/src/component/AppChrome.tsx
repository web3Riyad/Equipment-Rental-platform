"use client";

import React, { Suspense } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

const AppChromeInner: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const pathname = usePathname();
  const hideFooter =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/signin") ||
    pathname.startsWith("/signup");

  return (
    <>
      <Navbar />
      {children}
      {!hideFooter && <Footer />}
    </>
  );
};

const AppChrome: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <Suspense fallback={<>{children}</>}>
      <AppChromeInner>{children}</AppChromeInner>
    </Suspense>
  );
};

export default AppChrome;
