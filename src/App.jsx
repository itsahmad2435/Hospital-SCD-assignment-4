import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [formData, setFormData] = useState({
    patient: '',
    doctor: '',
    date: '',
    timeSlot: '',
    reason: ''
  });

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    fetchAppointments();
    fetchDoctors();
    fetchPatients();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await axios.get(`${API_URL}/appointments/all`);
      setAppointments(res.data);
    } catch (error) {
      console.error('Error fetching appointments', error);
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await axios.get(`${API_URL}/doctors`);
      setDoctors(res.data);
    } catch (error) {
      console.error('Error fetching doctors', error);
    }
  };

  const fetchPatients = async () => {
    try {
      const res = await axios.get(`${API_URL}/patients`);
      setPatients(res.data);
    } catch (error) {
      console.error('Error fetching patients', error);
    }
  };

  const handleSearch = async () => {
    try {
      const res = await axios.get(`${API_URL}/appointments/search?patientName=${searchQuery}`);
      setAppointments(res.data);
    } catch (error) {
      console.error('Error searching appointments', error);
    }
  };

  const handleCancel = async (id) => {
    try {
      await axios.put(`${API_URL}/appointments/${id}/cancel`);
      fetchAppointments();
    } catch (error) {
      console.error('Error cancelling appointment', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/appointments`, formData);
      fetchAppointments();
      setFormData({ patient: '', doctor: '', date: '', timeSlot: '', reason: '' });
      alert('Appointment booked successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error booking appointment');
    }
  };

  return (
    <div className="container">
      <h1>Hospital Appointment Management System</h1>

      <div className="search-bar">
        <input 
          type="text" 
          placeholder="Search by Patient Name" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button onClick={handleSearch}>Search</button>
        <button onClick={fetchAppointments} style={{ background: '#6c757d', marginLeft: '10px' }}>Clear</button>
      </div>

      <h2>Book New Appointment</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Patient</label>
          <select name="patient" value={formData.patient} onChange={handleChange} required>
            <option value="">Select Patient</option>
            {patients.map(p => (
              <option key={p._id} value={p._id}>{p.name} - {p.email}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Doctor</label>
          <select name="doctor" value={formData.doctor} onChange={handleChange} required>
            <option value="">Select Doctor</option>
            {doctors.map(d => (
              <option key={d._id} value={d._id}>{d.name} ({d.specialization})</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Date</label>
          <input type="date" name="date" value={formData.date} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Time Slot</label>
          <input type="time" name="timeSlot" value={formData.timeSlot} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Reason</label>
          <input type="text" name="reason" value={formData.reason} onChange={handleChange} required placeholder="e.g. General Checkup" />
        </div>
        <button type="submit" className="submit-btn">Book Appointment</button>
      </form>

      <h2>Appointments Dashboard</h2>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Time Slot</th>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Reason</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {appointments.length > 0 ? appointments.map(app => (
            <tr key={app._id}>
              <td>{new Date(app.date).toLocaleDateString()}</td>
              <td>{app.timeSlot}</td>
              <td>{app.patient?.name || 'Unknown'}</td>
              <td>{app.doctor?.name || 'Unknown'}</td>
              <td>{app.reason}</td>
              <td>{app.status}</td>
              <td>
                {app.status !== 'Cancelled' ? (
                  <button onClick={() => handleCancel(app._id)}>Cancel</button>
                ) : (
                  <span style={{ color: 'red' }}>Cancelled</span>
                )}
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan="7" style={{ textAlign: 'center' }}>No appointments found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;
