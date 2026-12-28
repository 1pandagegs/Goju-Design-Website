// Public connection details for the Goju CMS (Supabase project "goju-website"). The anon key is safe in the
// browser: row level security decides what it can read or write. Override with VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://qxpyouwnzombkltgowdi.supabase.co";
export const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF4cHlvdXduem9tYmtsdGdvd2RpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg0NTM5NTcsImV4cCI6MjExNDAyOTk1N30.oDmWYIZW829Soi6NsKPLr_3Aws9HDZeUbGawIbQ4cvQ";
