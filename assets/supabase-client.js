// Public browser configuration for the GGG development site.
// This publishable key is intended for browser use. Never put a Supabase
// secret/service_role key in this file or any other client-side asset.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://fvnytegrmvhcsaiqyvbi.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_9z-SAZpR9nTSEKjHGvwEvg_VwLOGMoi";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
