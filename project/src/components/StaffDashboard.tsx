import { useState, useEffect } from 'react';
import { Ambulance, LogOut, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { logout } from '../lib/auth';
import { createEmergency, getAmbulances, getEmergencies } from '../lib/emergencyService';
import { EMERGENCY_TYPES, GENDER_OPTIONS } from '../lib/emergencyTypes';
import type { Ambulance as AmbulanceType, Emergency } from '../lib/supabase';

type StaffDashboardProps = {
  onLogout: () => void;
};

export default function StaffDashboard({ onLogout }: StaffDashboardProps) {
  const [formData, setFormData] = useState({
    patient_name: '',
    age: '',
    gender: '',
    emergency_type: '',
    building_no: '',
    area: '',
    landmark: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [ambulances, setAmbulances] = useState<AmbulanceType[]>([]);
  const [emergencies, setEmergencies] = useState<Emergency[]>([]);

  const fetchData = async () => {
    const [ambulancesData, emergenciesData] = await Promise.all([
      getAmbulances(),
      getEmergencies()
    ]);
    setAmbulances(ambulancesData);
    setEmergencies(emergenciesData);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.patient_name.trim() || !formData.age || !formData.gender || !formData.emergency_type || !formData.building_no.trim() || !formData.area.trim()) {
      setMessage({ type: 'error', text: '⚠️ Please fill all required fields.' });
      return;
    }

    setLoading(true);
    setMessage(null);

    const result = await createEmergency({
      ...formData,
      age: parseInt(formData.age)
    });

    if (result.success) {
      setMessage({ type: 'success', text: result.message });
      setFormData({
        patient_name: '',
        age: '',
        gender: '',
        emergency_type: '',
        building_no: '',
        area: '',
        landmark: ''
      });
      fetchData();
    } else {
      setMessage({ type: 'error', text: result.message });
    }

    setLoading(false);
  };

  const handleLogout = () => {
    logout();
    onLogout();
  };

  const pendingEmergencies = emergencies.filter(e => e.status === 'Pending');
  const assignedEmergencies = emergencies.filter(e => e.status === 'Assigned');

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-red-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Ambulance className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold">SERAS - Staff Portal</h1>
                <p className="text-red-100 text-sm">Smart Emergency Resource Allocation System</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 bg-red-700 hover:bg-red-800 px-4 py-2 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Register New Emergency</h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Patient Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.patient_name}
                    onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="Enter patient name"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Patient Age <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="150"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      placeholder="Enter age"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gender <span className="text-red-600">*</span>
                    </label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    >
                      <option value="">Select gender</option>
                      {GENDER_OPTIONS.map((gender) => (
                        <option key={gender} value={gender}>{gender}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type of Emergency <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={formData.emergency_type}
                    onChange={(e) => setFormData({ ...formData, emergency_type: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  >
                    <option value="">Select emergency type</option>
                    {EMERGENCY_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Building No. <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.building_no}
                      onChange={(e) => setFormData({ ...formData, building_no: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      placeholder="Building number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Area / Locality <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.area}
                      onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      placeholder="Area name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nearby Popular Landmark <span className="text-gray-500 text-xs">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.landmark}
                    onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="Enter nearby landmark (optional)"
                  />
                </div>

                {message && (
                  <div className={`px-4 py-3 rounded-lg ${
                    message.type === 'success'
                      ? 'bg-green-50 border border-green-200 text-green-700'
                      : 'bg-red-50 border border-red-200 text-red-700'
                  }`}>
                    {message.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-lg transition shadow-md hover:shadow-lg disabled:opacity-50"
                >
                  {loading ? 'Submitting...' : 'Register Emergency'}
                </button>
              </form>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Active Emergencies</h2>

              {assignedEmergencies.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No active emergencies</p>
              ) : (
                <div className="space-y-3">
                  {assignedEmergencies.map((emergency) => (
                    <div key={emergency.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{emergency.patient_name} <span className="text-gray-500 text-sm">({emergency.age}Y, {emergency.gender})</span></h3>
                          <p className="text-sm text-red-600 font-medium">{emergency.emergency_type}</p>
                          <p className="text-sm text-gray-600 mt-1">
                            {emergency.building_no}, {emergency.area}
                          </p>
                          {emergency.landmark && <p className="text-xs text-gray-500">Near {emergency.landmark}</p>}
                        </div>
                        <div className="ml-4 flex flex-col items-end">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            {emergency.assigned_ambulance}
                          </span>
                          <span className="text-xs text-gray-500 mt-2">
                            {new Date(emergency.created_at).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {pendingEmergencies.length > 0 && (
              <div className="bg-white rounded-xl shadow-md p-6 mt-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-orange-500" />
                  Pending Emergencies
                </h2>
                <div className="space-y-3">
                  {pendingEmergencies.map((emergency) => (
                    <div key={emergency.id} className="border border-orange-200 bg-orange-50 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{emergency.patient_name} <span className="text-gray-500 text-sm">({emergency.age}Y, {emergency.gender})</span></h3>
                          <p className="text-sm text-red-600 font-medium">{emergency.emergency_type}</p>
                          <p className="text-sm text-gray-600 mt-1">
                            {emergency.building_no}, {emergency.area}
                          </p>
                          {emergency.landmark && <p className="text-xs text-gray-500">Near {emergency.landmark}</p>}
                        </div>
                        <span className="text-xs text-orange-600 font-medium">
                          Waiting for ambulance
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Ambulance Status</h2>
              <div className="space-y-4">
                {ambulances.map((ambulance) => (
                  <div
                    key={ambulance.id}
                    className={`border-2 rounded-lg p-4 transition ${
                      ambulance.status === 'Available'
                        ? 'border-green-300 bg-green-50'
                        : 'border-red-300 bg-red-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-lg">{ambulance.id}</span>
                      {ambulance.status === 'Available' ? (
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      ) : (
                        <AlertCircle className="w-6 h-6 text-red-600" />
                      )}
                    </div>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      ambulance.status === 'Available'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {ambulance.status === 'Available' ? '🟢 Available' : '🔴 Busy'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
