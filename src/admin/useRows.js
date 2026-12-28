import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "./supabase";

// Loads rows from one table and gives back a reload function. `build` adds filters/order to the query.
export function useRows(table, build = (q) => q.order("sort", { ascending: true }), select = "*") {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);
  const buildRef = useRef(build);
  const load = useCallback(async () => {
    const { data, error } = await buildRef.current(supabase.from(table).select(select));
    setError(error);
    setRows(data || []);
    return data || [];
  }, [table, select]);
  useEffect(() => {
    load();
  }, [load]);
  return [rows, load, setRows, error];
}

// Saves a new order: writes sort = index for every row whose position changed.
export async function saveOrder(table, rows) {
  await Promise.all(rows.map((r, i) => (r.sort === i ? null : supabase.from(table).update({ sort: i }).eq("id", r.id))));
}
