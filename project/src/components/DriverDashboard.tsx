import { useState, useEffect } from 'react';
import { Ambulance, LogOut, MapPin, Clock, CheckCircle2 } from 'lucide-react';
import { logout, getCurrentUser } from '../lib/auth';
import { getDriverAssignment, completeEmergency } from '../lib/emergencyService';
import type { Emergency } from '../lib/supabase';

type DriverDashboardProps = {
  onLogout: () => void;
};

export default function DriverDashboard({ onLogout }: DriverDashboardProps) {
  const [assignment, setAssignment] = useState<Emergency | null>(null);
  const [loading, setLoading] = useState(false);
  const user = getCurrentUser();

  const fetchAssignment = async () => {
    if (!user?.ambulance_id) return;
    const data = await getDriverAssignment(user.ambulance_id);
    setAssignment(data);
  };

  useEffect(() => {
    fetchAssignment();
    const interval = setInterval(fetchAssignment, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleComplete = async () => {
    if (!assignment || !user?.ambulance_id) return;

    setLoading(true);
    const result = await completeEmergency(assignment.id, user.ambulance_id);

    if (result.success) {
      setAssignment(null);
    }

    setLoading(false);
  };

  const handleLogout = () => {
    logout();
    onLogout();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-red-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Ambulance className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold">SERAS - Driver Portal</h1>
                <p className="text-red-100 text-sm">{user?.ambulance_id} Dashboard</p>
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {assignment ? (
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-red-600 to-red-700 px-8 py-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-1">Active Assignment</h2>
                  <p className="text-red-100">Emergency response required</p>
                </div>
                <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg">
                  <p className="text-xs text-red-100">Ambulance</p>
                  <p className="text-xl font-bold">{user?.ambulance_id}</p>
                </div>
              </div>
            </div>

            <div className="p-8">
              <div className="space-y-6">
                <div className="bg-red-50 border-l-4 border-red-600 p-6 rounded-r-lg">
                  <div className="flex items-center mb-2">
                    <AlertCircle className="w-6 h-6 text-red-600 mr-2" />
                    <h3 className="text-lg font-bold text-gray-900">Emergency Type</h3>
                  </div>
                  <p className="text-2xl font-bold text-red-600 ml-8">{assignment.emergency_type}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-sm font-semibold text-gray-600 mb-2">Patient Name</h3>
                    <p className="text-xl font-bold text-gray-900">{assignment.patient_name}</p>
                  </div>

                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-sm font-semibold text-gray-600 mb-2">Age</h3>
                    <p className="text-xl font-bold text-gray-900">{assignment.age} years</p>
                  </div>

                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-sm font-semibold text-gray-600 mb-2">Gender</h3>
                    <p className="text-xl font-bold text-gray-900">{assignment.gender}</p>
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                  <div className="flex items-center mb-2">
                    <Clock className="w-4 h-4 text-gray-600 mr-2" />
                    <h3 className="text-sm font-semibold text-gray-600">Registered At</h3>
                  </div>
                  <p className="text-lg font-semibold text-gray-900">
                    {new Date(assignment.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                  <div className="flex items-start mb-3">
                    <MapPin className="w-5 h-5 text-red-600 mr-2 mt-1 flex-shrink-0" />
                    <h3 className="text-lg font-bold text-gray-900">Location Details</h3>
                  </div>
                  <div className="ml-7 space-y-2">
                    <div className="flex items-baseline">
                      <span className="text-sm font-medium text-gray-600 w-32">Building No:</span>
                      <span className="text-base font-semibold text-gray-900">{assignment.building_no}</span>
                    </div>
                    <div className="flex items-baseline">
                      <span className="text-sm font-medium text-gray-600 w-32">Area:</span>
                      <span className="text-base font-semibold text-gray-900">{assignment.area}</span>
                    </div>
                    {assignment.landmark && (
                      <div className="flex items-baseline">
                        <span className="text-sm font-medium text-gray-600 w-32">Landmark:</span>
                        <span className="text-base font-semibold text-gray-900">{assignment.landmark}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={handleComplete}
                    disabled={loading}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-lg transition shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    <CheckCircle2 className="w-6 h-6" />
                    <span className="text-lg">{loading ? 'Completing...' : 'Mark as Completed'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6">
              <CheckCircle2 className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">No Active Assignment</h2>
            <p className="text-lg text-gray-600 mb-2">Your ambulance is currently available</p>
            <p className="text-sm text-gray-500">You will be automatically assigned when a new emergency is registered</p>

            <div className="mt-8 bg-gray-50 rounded-lg p-6">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-700">Status: Ready</span>
              </div>
              <p className="text-xs text-gray-500">This page updates automatically every 3 seconds</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AlertCircle({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <circle cx="12" cy="12" r="10" strokeWidth="2" />
      <line x1="12" y1="8" x2="12" y2="12" strokeWidth="2" />
      <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2" />
    </svg>
  );
}
