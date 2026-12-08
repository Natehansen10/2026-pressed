/*
  Site config. Leave supabaseUrl / supabaseAnonKey blank to run in local mode
  (spins and pressings are saved on this device only, and the page says so).
  Fill both in to make THE CHARTS and THE CRATE shared across every visitor.
  siteUrl is the public address, used for the "pressed at" line on downloaded sleeves.
  Testing without a server: add ?mock=remote to the URL (simulated latency and occasional failures),
  or ?mock=remote&fail=1 to force every request to fail.
*/
window.YIR_CONFIG = {
  supabaseUrl: "https://tptglkuzhagnzgyzlwdl.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwdGdsa3V6aGFnbnpneXpsd2RsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2OTYwNTYsImV4cCI6MjExMjI3MjA1Nn0.d6i_nh_9Wzp_m7HC4JNRmLwXE56LoJYJUXrs4pkB0AQ",
  siteUrl: "https://natehansen10.github.io/2026-pressed/"
};
