import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedInfo, setBookedInfo] = useState(null);

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;
    async function fetchDoctors() {
      setLoadingDoctors(true);
      try {
        const res = await apiClient.get('/doctors');
        if (!ignore) {
          const list = res.data.doctors || [];
          setDoctors(list);
          const firstAvailable = list.find((d) => d.isAvailable) || list[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch (err) {
        if (!ignore) {
          setError('Failed to load doctors. Please refresh and try again.');
        }
      } finally {
        if (!ignore) {
          setLoadingDoctors(false);
        }
      }
    }
    fetchDoctors();
    return () => {
      ignore = true;
    };
  }, []);

  // Derive payable fee during render from selected doctor and visitType
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedInfo(null);
    setSubmitting(true);

    try {
      const res = await apiClient.post(
        '/appointments',
        { doctorId, date, timeSlot, visitType },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setBookedInfo(res.data.appointment);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(
        err.response?.data?.message || 'Could not book appointment. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-container">
      <div className="card form-card">
        <h1>Book Appointment</h1>
        <p className="subtitle">
          Choose a doctor, preferred date, time slot, and consultation mode.
        </p>

        {loadingDoctors ? (
          <div className="loading-state">Loading available doctors...</div>
        ) : (
          <form onSubmit={handleSubmit} className="form-stack">
            <label className="field">
              <span>Doctor</span>
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select a doctor
                </option>
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} — {doc.specialization} (₹{doc.consultationFee}
                    {doc.isAvailable ? '' : ' · Unavailable'})
                  </option>
                ))}
              </select>
            </label>

            <div className="form-row">
              <label className="field">
                <span>Date</span>
                <input
                  type="date"
                  value={date}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </label>

              <label className="field">
                <span>Time Slot</span>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  required
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="field">
              <span>Visit Type</span>
              <select
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
                required
              >
                <option value="in-person">In-Person (100% fee)</option>
                <option value="video">Video Consultation (80% fee)</option>
              </select>
            </label>

            <div className="fee-banner">
              Payable fee: <strong>₹{payableFee}</strong>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {bookedInfo && (
              <div className="alert alert-success">
                Appointment confirmed! Your appointment number is{' '}
                <strong>{bookedInfo.appointmentNo}</strong> (Fee: ₹{bookedInfo.fee}).
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !doctorId}
            >
              {submitting ? 'Booking...' : 'Confirm Appointment'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

export default BookAppointmentPage;
