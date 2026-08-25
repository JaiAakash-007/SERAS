import { useState, useEffect } from 'react';
import Login from './components/Login';
import StaffDashboard from './components/StaffDashboard';
import DriverDashboard from './components/DriverDashboard';
import { getCurrentUser } from './lib/auth';

function App() {
  const [user, setUser] = useState(getCurrentUser());

  const handleLogin = () => {
    setUser(getCurrentUser());
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  if (user.role === 'staff') {
    return <StaffDashboard onLogout={handleLogout} />;
  }

  if (user.role === 'driver') {
    return <DriverDashboard onLogout={handleLogout} />;
  }

  return null;
}

export default App;
