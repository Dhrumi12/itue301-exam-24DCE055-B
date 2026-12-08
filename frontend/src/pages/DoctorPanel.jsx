import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function DoctorPanel() {
  const { user, role } = useAuth();

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  return (
    <section className="page-container">
      <div className="card doctor-panel-card">
        <h1>Doctor Panel</h1>
        <p className="subtitle">
          Signed in as {user?.name || 'Doctor'} · Clinical workflow &amp; status updates
        </p>

        <div className="placeholder-box">
          <h2>Appointment Status Updates</h2>
          <p>
            Placeholder for moving patient appointments through the consultation queue:
            <strong> booked → checked-in → in-consultation → completed</strong>, and
            toggling doctor availability via <code>PATCH /api/v1/doctors/:id</code>.
          </p>
        </div>
      </div>
    </section>
  );
}

export default DoctorPanel;
