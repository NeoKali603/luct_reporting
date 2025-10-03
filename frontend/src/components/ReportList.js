import React, { useEffect, useState } from 'react';
import api from '../utils/api';

const ReportList = () => {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');

  const fetchReports = async (query = '') => {
    const res = query
      ? await api.get(`/reports/search?q=${query}`)
      : await api.get('/reports');
    setReports(res.data);
  };

  useEffect(() => { fetchReports(); }, []);

  const handleSearch = e => {
    setSearch(e.target.value);
    fetchReports(e.target.value);
  };

  return (
    <div className="container mt-3">
      <h3>Reports</h3>
      <input
        type="text"
        placeholder="Search by Course, Class or Lecturer"
        className="form-control mb-3"
        value={search}
        onChange={handleSearch}
      />
      <table className="table table-bordered">
        <thead>
          <tr>
            <th>Course Name</th>
            <th>Class Name</th>
            <th>Week</th>
            <th>Date</th>
            <th>Students Present</th>
          </tr>
        </thead>
        <tbody>
          {reports.map(r => (
            <tr key={r.id}>
              <td>{r.course_name}</td>
              <td>{r.class_name}</td>
              <td>{r.week_of_reporting}</td>
              <td>{r.date_of_lecture}</td>
              <td>{r.students_present}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ReportList;
