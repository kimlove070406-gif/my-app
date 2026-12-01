import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://kykzyvephrxsqozdgkco.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_SR4A5Ux1LzWIXCFnnJc45w_rHvSz5Lt';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
