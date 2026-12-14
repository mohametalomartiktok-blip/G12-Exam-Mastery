import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://hzerfhumetumqlacgwsg.supabase.co'
const SUPABASE_KEY = 'sb_publishable_Hg3hOAmYXazly9QOHEO4Dg_F2p4gHgo'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
