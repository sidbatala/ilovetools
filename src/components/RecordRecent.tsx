"use client";

import { useEffect } from "react";

/** Records visited tools locally so the search box can show "Recently used". */
export function RecordRecent({ id }: { id: string }) {
  useEffect(() => {
    try {
      const prev: string[] = JSON.parse(localStorage.getItem("tn_recent") ?? "[]");
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, 8);
      localStorage.setItem("tn_recent", JSON.stringify(next));
    } catch {}
  }, [id]);
  return null;
}
