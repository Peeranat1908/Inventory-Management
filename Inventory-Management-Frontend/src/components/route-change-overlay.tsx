"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export default function RouteChangeBar() {
   const pathname = usePathname();
  const firstLoad = useRef(true);

  const [visible, setVisible] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }

    setVisible(true);

    timerRef.current = setTimeout(() => {
      setVisible(false);
    }, 200);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [pathname]);

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[9999] flex items-center justify-center transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      style={{
        backgroundColor: "rgba(0,0,0,0.10)",
      }}
    >
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-6  border-white/20" />
        <div className="absolute inset-0 rounded-full border-6 border-t-transparent border-blue-500 animate-spin" />
      </div>
    </div>
  );
}
