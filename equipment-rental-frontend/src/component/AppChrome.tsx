"use client";

import React, { Suspense } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

const AppChromeInner: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");

  return (
    <>
      <Navbar />
      {children}
      {!isDashboard && <Footer />}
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
