import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEmployee } from '../api/employeeApi';
import getErrorMessage from '../utils/getErrorMessage';
import getImageUrl from '../utils/getImageUrl';

function EmployeeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(function () {
    async function loadEmployee() {
      try {
        const response = await getEmployee(id);
        setEmployee(response.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }

    loadEmployee();
  }, [id]);

  if (loading) {
    return <div className="container"><p>Loading employee...</p></div>;
  }

  if (error) {
    return (
      <div className="container">
        <p className="error">{error}</p>
        <button onClick={function () { navigate('/employees'); }}>Back to list</button>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Employee Details</h2>

        {employee.profile_picture ? (
          <img
            src={getImageUrl(employee.profile_picture)}
            alt="Profile"
            className="detail-picture"
          />
        ) : (
          <div className="detail-picture avatar"></div>
        )}

        <p><strong>Name:</strong> {employee.first_name} {employee.last_name}</p>
        <p><strong>Email:</strong> {employee.email}</p>
        <p><strong>Position:</strong> {employee.position}</p>
        <p><strong>Department:</strong> {employee.department}</p>
        <p><strong>Salary:</strong> ${employee.salary}</p>
        <p><strong>Date of joining:</strong> {employee.date_of_joining.slice(0, 10)}</p>

        <button onClick={function () { navigate('/employees/' + id + '/edit'); }}>Edit</button>
        <button
          className="gray"
          style={{ marginLeft: 8 }}
          onClick={function () { navigate('/employees'); }}
        >
          Back to list
        </button>
      </div>
    </div>
  );
}

export default EmployeeDetails;