import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getEmployees, searchEmployees, deleteEmployee } from '../api/employeeApi';
import getErrorMessage from '../utils/getErrorMessage';
import getImageUrl from '../utils/getImageUrl';

function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');

  const navigate = useNavigate();

  // loads all employees, or only the matching ones if search params are given
  async function loadEmployees(params) {
    setLoading(true);
    setError('');

    try {
      let response;

      if (params) {
        response = await searchEmployees(params);
      } else {
        response = await getEmployees();
      }

      setEmployees(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(function () {
    loadEmployees();
  }, []);

  function handleSearch(e) {
    e.preventDefault();

    const params = {};

    if (department.trim() !== '') {
      params.department = department.trim();
    }

    if (position.trim() !== '') {
      params.position = position.trim();
    }

    // nothing typed means show everyone
    if (!params.department && !params.position) {
      loadEmployees();
    } else {
      loadEmployees(params);
    }
  }

  function handleClear() {
    setDepartment('');
    setPosition('');
    loadEmployees();
  }

  async function handleDelete(employee) {
    const name = employee.first_name + ' ' + employee.last_name;
    const sure = window.confirm('Are you sure you want to delete ' + name + '?');

    if (!sure) {
      return;
    }

    try {
      await deleteEmployee(employee._id);

      // remove the deleted employee from the screen
      setEmployees(employees.filter(function (item) {
        return item._id !== employee._id;
      }));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="container">
      <div className="top-row">
        <h2>Employees</h2>
        <button onClick={function () { navigate('/employees/add'); }}>Add Employee</button>
      </div>

      <form className="search-row" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Department"
          value={department}
          onChange={function (e) { setDepartment(e.target.value); }}
        />
        <input
          type="text"
          placeholder="Position"
          value={position}
          onChange={function (e) { setPosition(e.target.value); }}
        />
        <button type="submit">Search</button>
        <button type="button" className="gray" onClick={handleClear}>Clear</button>
      </form>

      {loading && <p>Loading employees...</p>}

      {error && <p className="error">{error}</p>}

      {!loading && !error && employees.length === 0 && (
        <p>No employees found.</p>
      )}

      {!loading && employees.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Picture</th>
              <th>Name</th>
              <th>Position</th>
              <th>Department</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(function (employee) {
              return (
                <tr key={employee._id}>
                  <td>
                    {employee.profile_picture ? (
                      <img
                        src={getImageUrl(employee.profile_picture)}
                        alt="Profile"
                        className="avatar"
                      />
                    ) : (
                      <div className="avatar"></div>
                    )}
                  </td>
                  <td>{employee.first_name} {employee.last_name}</td>
                  <td>{employee.position}</td>
                  <td>{employee.department}</td>
                  <td>
                    <button
                      style={{ marginTop: 0, marginRight: 8 }}
                      onClick={function () { navigate('/employees/' + employee._id); }}
                    >
                      View
                    </button>
                    <button
                      style={{ marginTop: 0, marginRight: 8 }}
                      className="gray"
                      onClick={function () { navigate('/employees/' + employee._id + '/edit'); }}
                    >
                      Edit
                    </button>
                    <button
                      style={{ marginTop: 0 }}
                      className="danger"
                      onClick={function () { handleDelete(employee); }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default EmployeeList;