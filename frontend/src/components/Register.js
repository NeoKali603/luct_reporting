import React, { useState } from 'react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [form, setForm] = useState({ name:'', surname:'', email:'', password:'', role:'student', student_number:'', faculty:'', course_code:'', lecture_code:'' });
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/register', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.user.role);
      navigate('/');
    } catch(err) {
      alert(err.response.data.msg || 'Registration failed');
    }
  };

  return (
    <div className="container mt-5">
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" name="name" placeholder="Name" className="form-control mb-2" value={form.name} onChange={handleChange} required />
        <input type="text" name="surname" placeholder="Surname" className="form-control mb-2" value={form.surname} onChange={handleChange} required />
        <input type="email" name="email" placeholder="Email" className="form-control mb-2" value={form.email} onChange={handleChange} required />
        <input type="password" name="password" placeholder="Password" className="form-control mb-2" value={form.password} onChange={handleChange} required />
        <select name="role" className="form-control mb-2" value={form.role} onChange={handleChange}>
          <option value="student">Student</option>
          <option value="lecturer">Lecturer</option>
          <option value="prl">PRL</option>
          <option value="pl">PL</option>
        </select>
        {form.role==='student' && <>
          <input type="text" name="student_number" placeholder="Student Number" className="form-control mb-2" value={form.student_number} onChange={handleChange} />
          <input type="text" name="faculty" placeholder="Faculty" className="form-control mb-2" value={form.faculty} onChange={handleChange} />
          <input type="text" name="course_code" placeholder="Course Code" className="form-control mb-2" value={form.course_code} onChange={handleChange} />
        </>}
        {form.role==='lecturer' && <>
          <input type="text" name="faculty" placeholder="Faculty" className="form-control mb-2" value={form.faculty} onChange={handleChange} />
          <input type="text" name="lecture_code" placeholder="Lecture Code" className="form-control mb-2" value={form.lecture_code} onChange={handleChange} />
        </>}
        <button className="btn btn-success">Register</button>
      </form>
    </div>
  );
};

export default Register;
