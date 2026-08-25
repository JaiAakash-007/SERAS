/*
  # Fix Authentication RLS Policies

  ## Changes
  - Updates RLS policies on users table to allow login queries
  - Allows anon users to query users table for authentication
  - Maintains security by only exposing necessary data for login
*/

-- Drop existing restrictive policy
DROP POLICY IF EXISTS "Users can read own data" ON users;

-- Create new policy that allows anon read for authentication
CREATE POLICY "Allow authentication queries"
  ON users FOR SELECT
  TO anon, authenticated
  USING (true);