import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signupUser } from '../api/authApi';
import getErrorMessage from '../utils/getErrorMessage';

function Signup() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // returns an error message, or an empty string if everything is fine
  function checkForm() {
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
      return 'Username must be 3 to 30 characters (letters, numbers and underscores only)';
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return 'Please enter a valid email';
    }
    if (password.length < 8 || password.length > 64) {
      return 'Password must be 8 to 64 characters';
    }
    if (!/[a-z]/.test(password)) {
      return 'Password must contain a lowercase letter';
    }
    if (!/[A-Z]/.test(password)) {
      return 'Password must contain an uppercase letter';
    }
    if (!/[0-9]/.test(password)) {
      return 'Password must contain a number';
    }
    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const problem = checkForm();

    if (problem !== '') {
      setError(problem);
      return;
    }

    setLoading(true);

    try {
      await signupUser({
        username: username.trim(),
        email: email.trim(),
        password: password
      });
      navigate('/login');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <div className="card form-card">
        <h2>Sign up</h2>

        <form onSubmit={handleSubmit}>
          <label>Username</label>
          <input
            type="text"
            value={username}
            onChange={function (e) { setUsername(e.target.value); }}
          />

          <label>Email</label>
          <input
            type="text"
            value={email}
            onChange={function (e) { setEmail(e.target.value); }}
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={function (e) { setPassword(e.target.value); }}
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign up'}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        <p className="message">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;