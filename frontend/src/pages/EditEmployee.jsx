import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EmployeeForm from '../components/EmployeeForm';
import { getEmployee, updateEmployee } from '../api/employeeApi';
import getErrorMessage from '../utils/getErrorMessage';

function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');

  useEffect(function () {
    async function loadEmployee() {
      try {
        const response = await getEmployee(id);
        setEmployee(response.data);
      } catch (err) {
        setLoadError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }

    loadEmployee();
  }, [id]);

  async function handleSubmit(formData) {
    setSaving(true);
    setSaveError('');

    try {
      await updateEmployee(id, formData);
      navigate('/employees');
    } catch (err) {
      setSaveError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="container"><p>Loading employee...</p></div>;
  }

  if (loadError) {
    return (
      <div className="container">
        <p className="error">{loadError}</p>
        <button onClick={function () { navigate('/employees'); }}>Back to list</button>
      </div>
    );
  }

  // the form needs the date as yyyy-mm-dd
  const values = {
    first_name: employee.first_name,
    last_name: employee.last_name,
    email: employee.email,
    position: employee.position,
    salary: employee.salary,
    date_of_joining: employee.date_of_joining.slice(0, 10),
    department: employee.department
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Edit Employee</h2>
        <EmployeeForm
          initialValues={values}
          existingPicture={employee.profile_picture}
          onSubmit={handleSubmit}
          submitLabel="Save Changes"
          loading={saving}
          serverError={saveError}
        />
      </div>
    </div>
  );
}

export default EditEmployee;