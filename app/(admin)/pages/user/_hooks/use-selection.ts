"use client";

import { useState } from "react";

export function useSelection() {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  return {
    selected,
    set: (ids: string[]) => setSelected(new Set(ids)),
    clear: () => setSelected(new Set()),
    toggle: (id: string) =>
      setSelected((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    remove: (ids: string[]) =>
      setSelected((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => next.delete(id));
        return next;
      }),
  };
}
