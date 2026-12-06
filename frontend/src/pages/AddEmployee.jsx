import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmployeeForm from '../components/EmployeeForm';
import { createEmployee } from '../api/employeeApi';
import getErrorMessage from '../utils/getErrorMessage';

function AddEmployee() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const emptyValues = {
    first_name: '',
    last_name: '',
    email: '',
    position: '',
    salary: '',
    date_of_joining: '',
    department: ''
  };

  async function handleSubmit(formData) {
    setLoading(true);
    setError('');

    try {
      await createEmployee(formData);
      navigate('/employees');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Add Employee</h2>
        <EmployeeForm
          initialValues={emptyValues}
          existingPicture=""
          onSubmit={handleSubmit}
          submitLabel="Add Employee"
          loading={loading}
          serverError={error}
        />
      </div>
    </div>
  );
}

export default AddEmployee;