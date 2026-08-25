/*
  # Update User Credentials to Email Format

  ## Changes
  - Updates all existing user accounts to use email-style usernames
  - Changes passwords to unique, secure passwords per account
  
  ## Updated Credentials
  - Staff: staff@seras.com / staff1234
  - AMB1 Driver: amb1@seras.com / amb1drive
  - AMB2 Driver: amb2@seras.com / amb2go
*/

-- Update existing user credentials
UPDATE users 
SET username = 'staff@seras.com', password = 'staff1234'
WHERE role = 'staff';

UPDATE users 
SET username = 'amb1@seras.com', password = 'amb1drive'
WHERE ambulance_id = 'AMB1';

UPDATE users 
SET username = 'amb2@seras.com', password = 'amb2go'
WHERE ambulance_id = 'AMB2';