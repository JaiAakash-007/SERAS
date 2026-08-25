export const EMERGENCY_TYPES = [
  'Heart Attack',
  'Road Accident',
  'Pregnancy / Labour Pain',
  'Seizure / Epilepsy',
  'Animal Bite',
  'Burn Injury',
  'Poisoning',
  'Electric Shock',
  'Fracture / Bone Injury',
  'Stroke',
  'Asthma Attack',
  'Cardiac Arrest',
  'Drowning',
  'Snake Bite',
  'Unconscious Patient',
  'Chest Pain',
  'Head Injury',
  'Allergic Reaction',
  'Diabetic Emergency',
  'Suicide Attempt',
  'Violence / Crime Injury',
  'Child Emergency',
  'Elderly Fall',
  'Trauma / Severe Injury',
  'Paralysis',
  'Other'
];

export const getPriorityLevel = (emergencyType: string): 1 | 2 | 3 => {
  const highPriority = [
    'Heart Attack',
    'Cardiac Arrest',
    'Stroke',
    'Paralysis',
    'Pregnancy / Labour Pain',
    'Seizure / Epilepsy',
    'Unconscious Patient',
    'Asthma Attack',
    'Snake Bite',
    'Drowning'
  ];

  const mediumPriority = [
    'Road Accident',
    'Fracture / Bone Injury',
    'Trauma / Severe Injury',
    'Burn Injury',
    'Electric Shock',
    'Poisoning',
    'Child Emergency',
    'Head Injury',
    'Chest Pain',
    'Suicide Attempt',
    'Violence / Crime Injury'
  ];

  if (highPriority.includes(emergencyType)) return 1;
  if (mediumPriority.includes(emergencyType)) return 2;
  return 3;
};

export const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
