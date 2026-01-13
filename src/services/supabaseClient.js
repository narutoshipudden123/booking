import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'https://zxwdkmvjkmntjbxfexqg.supabase.co';
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp4d2RrbXZqa21udGpieGZleHFnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODI2OTM2NCwiZXhwIjoyMDgzODQ1MzY0fQ.5cRIcmpTGXs09gb9j0zH13XQB3Vj8eEN3--Wf5CdK3I';

export const supabase = createClient(supabaseUrl, supabaseKey);
