const { createClient } = require('@supabase/supabase-js');

// Server only: this key bypasses Row Level Security
module.exports = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false }
});