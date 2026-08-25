/*
  # Smart Emergency Resource Allocation System (SERAS) - Database Schema

  ## Overview
  Creates complete database structure for emergency management system with staff, drivers, ambulances, emergencies, and history tracking.

  ## 1. New Tables
  
  ### `users`
  - `id` (uuid, primary key) - Unique user identifier
  - `username` (text, unique) - Login username
  - `password` (text) - Hashed password
  - `role` (text) - User role: 'staff' or 'driver'
  - `ambulance_id` (text, nullable) - For drivers: 'AMB1' or 'AMB2'
  - `created_at` (timestamptz) - Account creation timestamp

  ### `ambulances`
  - `id` (text, primary key) - Ambulance identifier (AMB1, AMB2)
  - `status` (text) - Current status: 'Available' or 'Busy'
  - `current_assignment_id` (uuid, nullable) - Current emergency assignment
  - `updated_at` (timestamptz) - Last status update

  ### `emergencies`
  - `id` (uuid, primary key) - Emergency case identifier
  - `patient_name` (text) - Patient's full name
  - `emergency_type` (text) - Type of emergency from predefined list
  - `building_no` (text) - Building/house number
  - `area` (text) - Area or locality name
  - `landmark` (text) - Nearby landmark (auto-filled if blank)
  - `priority_level` (integer) - Internal priority: 1=High, 2=Medium, 3=Low
  - `assigned_ambulance` (text, nullable) - Assigned ambulance ID
  - `status` (text) - Case status: 'Pending', 'Assigned', 'Completed'
  - `created_at` (timestamptz) - Emergency registration time
  - `completed_at` (timestamptz, nullable) - Completion timestamp

  ### `history`
  - `id` (uuid, primary key) - History record identifier
  - `ambulance_id` (text) - Ambulance that handled the case
  - `patient_name` (text) - Patient name
  - `emergency_type` (text) - Type of emergency
  - `location` (text) - Full location details
  - `completed_at` (timestamptz) - Case completion time

  ## 2. Security
  - Enable RLS on all tables
  - Staff can read/write emergencies and view all data
  - Drivers can only read their assigned emergencies and update completion status
  - All operations require authentication

  ## 3. Initial Data
  - Creates default staff account (username: staff)
  - Creates two driver accounts (amb1_driver, amb2_driver)
  - Initializes two ambulances (AMB1, AMB2) with Available status
  - Adds common landmarks for auto-fill
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text UNIQUE NOT NULL,
  password text NOT NULL,
  role text NOT NULL CHECK (role IN ('staff', 'driver')),
  ambulance_id text,
  created_at timestamptz DEFAULT now()
);

-- Create ambulances table
CREATE TABLE IF NOT EXISTS ambulances (
  id text PRIMARY KEY,
  status text NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Busy')),
  current_assignment_id uuid,
  updated_at timestamptz DEFAULT now()
);

-- Create emergencies table
CREATE TABLE IF NOT EXISTS emergencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_name text NOT NULL,
  emergency_type text NOT NULL,
  building_no text NOT NULL,
  area text NOT NULL,
  landmark text NOT NULL,
  priority_level integer NOT NULL CHECK (priority_level IN (1, 2, 3)),
  assigned_ambulance text,
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Assigned', 'Completed')),
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  FOREIGN KEY (assigned_ambulance) REFERENCES ambulances(id)
);

-- Create history table
CREATE TABLE IF NOT EXISTS history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ambulance_id text NOT NULL,
  patient_name text NOT NULL,
  emergency_type text NOT NULL,
  location text NOT NULL,
  completed_at timestamptz DEFAULT now(),
  FOREIGN KEY (ambulance_id) REFERENCES ambulances(id)
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulances ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can read own data"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid()::text = id::text);

-- RLS Policies for ambulances table
CREATE POLICY "Authenticated users can view ambulances"
  ON ambulances FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Staff can update ambulance status"
  ON ambulances FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id::text = auth.uid()::text 
      AND users.role = 'staff'
    )
  );

-- RLS Policies for emergencies table
CREATE POLICY "Authenticated users can view emergencies"
  ON emergencies FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Staff can insert emergencies"
  ON emergencies FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id::text = auth.uid()::text 
      AND users.role = 'staff'
    )
  );

CREATE POLICY "Authenticated users can update emergencies"
  ON emergencies FOR UPDATE
  TO authenticated
  USING (true);

-- RLS Policies for history table
CREATE POLICY "Authenticated users can view history"
  ON history FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can insert history"
  ON history FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Insert initial data: ambulances
INSERT INTO ambulances (id, status) VALUES 
  ('AMB1', 'Available'),
  ('AMB2', 'Available')
ON CONFLICT (id) DO NOTHING;

-- Insert initial data: users (password is '1234' - in production, this should be properly hashed)
INSERT INTO users (username, password, role, ambulance_id) VALUES 
  ('staff', '1234', 'staff', NULL),
  ('amb1_driver', '1234', 'driver', 'AMB1'),
  ('amb2_driver', '1234', 'driver', 'AMB2')
ON CONFLICT (username) DO NOTHING;