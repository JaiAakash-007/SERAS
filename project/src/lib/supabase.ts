import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type User = {
  id: string;
  username: string;
  password: string;
  role: 'staff' | 'driver';
  ambulance_id: string | null;
  created_at: string;
};

export type Ambulance = {
  id: string;
  status: 'Available' | 'Busy';
  current_assignment_id: string | null;
  updated_at: string;
};

export type Emergency = {
  id: string;
  patient_name: string;
  age: number;
  gender: string;
  emergency_type: string;
  building_no: string;
  area: string;
  landmark: string;
  priority_level: 1 | 2 | 3;
  assigned_ambulance: string | null;
  status: 'Pending' | 'Assigned' | 'Completed';
  created_at: string;
  completed_at: string | null;
};

export type History = {
  id: string;
  ambulance_id: string;
  patient_name: string;
  emergency_type: string;
  location: string;
  completed_at: string;
};
