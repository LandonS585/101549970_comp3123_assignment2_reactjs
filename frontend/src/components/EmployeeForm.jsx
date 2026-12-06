import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import getImageUrl from '../utils/getImageUrl';

function EmployeeForm({ initialValues, existingPicture, onSubmit, submitLabel, loading, serverError }) {
  const [firstName, setFirstName] = useState(initialValues.first_name);
  const [lastName, setLastName] = useState(initialValues.last_name);
  const [email, setEmail] = useState(initialValues.email);
  const [position, setPosition] = useState(initialValues.position);
  const [salary, setSalary] = useState(initialValues.salary);
  const [dateOfJoining, setDateOfJoining] = useState(initialValues.date_of_joining);
  const [department, setDepartment] = useState(initialValues.department);

  const [pictureFile, setPictureFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [formError, setFormError] = useState('');

  const navigate = useNavigate();

  function handlePictureChange(e) {
    const file = e.target.files[0];

    if (!file) {
      setPictureFile(null);
      setPreviewUrl('');
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      setFormError('Picture must be a JPEG, PNG or WebP image');
      e.target.value = '';
      setPictureFile(null);
      setPreviewUrl('');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setFormError('Picture must be 2 MB or smaller');
      e.target.value = '';
      setPictureFile(null);
      setPreviewUrl('');
      return;
    }

    setFormError('');
    setPictureFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  // returns an error message, or an empty string if everything is fine
  function checkForm() {
    if (firstName.trim() === '') {
      return 'First name is required';
    }
    if (lastName.trim() === '') {
      return 'Last name is required';
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return 'Please enter a valid email';
    }
    if (position.trim() === '') {
      return 'Position is required';
    }
    if (salary === '' || Number(salary) <= 0) {
      return 'Salary must be a number greater than 0';
    }
    if (dateOfJoining === '') {
      return 'Date of joining is required';
    }
    if (department.trim() === '') {
      return 'Department is required';
    }
    return '';
  }

  function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    const problem = checkForm();

    if (problem !== '') {
      setFormError(problem);
      return;
    }

    // FormData is used so the picture file can be sent with the text fields
    const formData = new FormData();
    formData.append('first_name', firstName.trim());
    formData.append('last_name', lastName.trim());
    formData.append('email', email.trim());
    formData.append('position', position.trim());
    formData.append('salary', salary);
    formData.append('date_of_joining', dateOfJoining);
    formData.append('department', department.trim());

    if (pictureFile) {
      formData.append('profile_picture', pictureFile);
    }

    onSubmit(formData);
  }

  // show the new picture preview, or the saved picture if there is no new one
  let shownPicture = '';

  if (previewUrl) {
    shownPicture = previewUrl;
  } else if (existingPicture) {
    shownPicture = getImageUrl(existingPicture);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>First name</label>
      <input type="text" value={firstName} onChange={function (e) { setFirstName(e.target.value); }} />

      <label>Last name</label>
      <input type="text" value={lastName} onChange={function (e) { setLastName(e.target.value); }} />

      <label>Email</label>
      <input type="text" value={email} onChange={function (e) { setEmail(e.target.value); }} />

      <label>Position</label>
      <input type="text" value={position} onChange={function (e) { setPosition(e.target.value); }} />

      <label>Salary</label>
      <input type="number" min="0" step="any" value={salary} onChange={function (e) { setSalary(e.target.value); }} />

      <label>Date of joining</label>
      <input type="date" value={dateOfJoining} onChange={function (e) { setDateOfJoining(e.target.value); }} />

      <label>Department</label>
      <input type="text" value={department} onChange={function (e) { setDepartment(e.target.value); }} />

      <label>Profile picture</label>
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePictureChange} />

      {shownPicture && (
        <p>
          <img src={shownPicture} alt="Preview" className="detail-picture" />
        </p>
      )}

      <button type="submit" disabled={loading}>
        {loading ? 'Saving...' : submitLabel}
      </button>
      <button
        type="button"
        className="gray"
        style={{ marginLeft: 8 }}
        onClick={function () { navigate('/employees'); }}
      >
        Cancel
      </button>

      {formError && <p className="error">{formError}</p>}
      {serverError && <p className="error">{serverError}</p>}
    </form>
  );
}

export default EmployeeForm;