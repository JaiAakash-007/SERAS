import { supabase, Emergency, Ambulance } from './supabase';
import { getPriorityLevel } from './emergencyTypes';

export const createEmergency = async (data: {
  patient_name: string;
  age: number;
  gender: string;
  emergency_type: string;
  building_no: string;
  area: string;
  landmark: string;
}): Promise<{ success: boolean; message: string }> => {
  const landmark = data.landmark.trim();
  const priority_level = getPriorityLevel(data.emergency_type);

  const { data: ambulances, error: ambulanceError } = await supabase
    .from('ambulances')
    .select('*')
    .eq('status', 'Available')
    .order('id');

  if (ambulanceError) {
    return { success: false, message: 'Error checking ambulance availability' };
  }

  let assigned_ambulance = null;
  let status: 'Pending' | 'Assigned' = 'Pending';

  if (ambulances && ambulances.length > 0) {
    assigned_ambulance = ambulances[0].id;
    status = 'Assigned';
  }

  const { data: emergency, error: emergencyError } = await supabase
    .from('emergencies')
    .insert({
      patient_name: data.patient_name,
      age: data.age,
      gender: data.gender,
      emergency_type: data.emergency_type,
      building_no: data.building_no,
      area: data.area,
      landmark,
      priority_level,
      assigned_ambulance,
      status
    })
    .select()
    .single();

  if (emergencyError || !emergency) {
    return { success: false, message: 'Error creating emergency' };
  }

  if (assigned_ambulance) {
    await supabase
      .from('ambulances')
      .update({
        status: 'Busy',
        current_assignment_id: emergency.id,
        updated_at: new Date().toISOString()
      })
      .eq('id', assigned_ambulance);

    return {
      success: true,
      message: `Emergency assigned to ${assigned_ambulance}`
    };
  }

  return {
    success: true,
    message: 'Emergency added to queue. Will be assigned when ambulance becomes available.'
  };
};

export const completeEmergency = async (
  emergencyId: string,
  ambulanceId: string
): Promise<{ success: boolean }> => {
  const { data: emergency } = await supabase
    .from('emergencies')
    .select('*')
    .eq('id', emergencyId)
    .single();

  if (!emergency) {
    return { success: false };
  }

  await supabase
    .from('emergencies')
    .update({
      status: 'Completed',
      completed_at: new Date().toISOString()
    })
    .eq('id', emergencyId);

  const locationParts = [emergency.building_no, emergency.area];
  if (emergency.landmark) {
    locationParts.push(`Near ${emergency.landmark}`);
  }

  await supabase
    .from('history')
    .insert({
      ambulance_id: ambulanceId,
      patient_name: emergency.patient_name,
      emergency_type: emergency.emergency_type,
      location: locationParts.join(', ')
    });

  await supabase
    .from('ambulances')
    .update({
      status: 'Available',
      current_assignment_id: null,
      updated_at: new Date().toISOString()
    })
    .eq('id', ambulanceId);

  const { data: pendingEmergencies } = await supabase
    .from('emergencies')
    .select('*')
    .eq('status', 'Pending')
    .order('priority_level', { ascending: true })
    .order('created_at', { ascending: true });

  if (pendingEmergencies && pendingEmergencies.length > 0) {
    const nextEmergency = pendingEmergencies[0];

    await supabase
      .from('emergencies')
      .update({
        assigned_ambulance: ambulanceId,
        status: 'Assigned'
      })
      .eq('id', nextEmergency.id);

    await supabase
      .from('ambulances')
      .update({
        status: 'Busy',
        current_assignment_id: nextEmergency.id,
        updated_at: new Date().toISOString()
      })
      .eq('id', ambulanceId);
  }

  return { success: true };
};

export const getAmbulances = async (): Promise<Ambulance[]> => {
  const { data, error } = await supabase
    .from('ambulances')
    .select('*')
    .order('id');

  return data || [];
};

export const getEmergencies = async (): Promise<Emergency[]> => {
  const { data, error } = await supabase
    .from('emergencies')
    .select('*')
    .in('status', ['Pending', 'Assigned'])
    .order('created_at', { ascending: false });

  return data || [];
};

export const getDriverAssignment = async (ambulanceId: string): Promise<Emergency | null> => {
  const { data, error } = await supabase
    .from('emergencies')
    .select('*')
    .eq('assigned_ambulance', ambulanceId)
    .eq('status', 'Assigned')
    .maybeSingle();

  return data;
};
