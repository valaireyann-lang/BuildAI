import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://umkhkcwktjdrkzvdrzxf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_PtHLRj--EM1XIG0ErMdA5Q_WW025vf2";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
