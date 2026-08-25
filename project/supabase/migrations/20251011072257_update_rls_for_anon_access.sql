/*
  # Update RLS Policies for Anonymous Access

  ## Changes
  - Updates RLS policies to allow anonymous access for all operations
  - Required because we're using custom authentication instead of Supabase Auth
  - Maintains table-level RLS but allows anon role to perform operations
*/

-- Drop existing restrictive policies on ambulances
DROP POLICY IF EXISTS "Authenticated users can view ambulances" ON ambulances;
DROP POLICY IF EXISTS "Staff can update ambulance status" ON ambulances;

-- Create new policies for ambulances
CREATE POLICY "Allow all to view ambulances"
  ON ambulances FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow all to update ambulances"
  ON ambulances FOR UPDATE
  TO anon, authenticated
  USING (true);

-- Drop existing restrictive policies on emergencies
DROP POLICY IF EXISTS "Authenticated users can view emergencies" ON emergencies;
DROP POLICY IF EXISTS "Staff can insert emergencies" ON emergencies;
DROP POLICY IF EXISTS "Authenticated users can update emergencies" ON emergencies;

-- Create new policies for emergencies
CREATE POLICY "Allow all to view emergencies"
  ON emergencies FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow all to insert emergencies"
  ON emergencies FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow all to update emergencies"
  ON emergencies FOR UPDATE
  TO anon, authenticated
  USING (true);

-- Drop existing restrictive policies on history
DROP POLICY IF EXISTS "Authenticated users can view history" ON history;
DROP POLICY IF EXISTS "System can insert history" ON history;

-- Create new policies for history
CREATE POLICY "Allow all to view history"
  ON history FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow all to insert history"
  ON history FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);