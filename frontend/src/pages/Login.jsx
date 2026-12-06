import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../api/authApi';
import { AuthContext } from '../context/AuthContext';
import getErrorMessage from '../utils/getErrorMessage';

function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (identifier.trim() === '' || password === '') {
      setError('Please enter your username or email and your password');
      return;
    }

    // send email if they typed an @, otherwise send username
    const data = { password: password };

    if (identifier.includes('@')) {
      data.email = identifier.trim();
    } else {
      data.username = identifier.trim();
    }

    setLoading(true);

    try {
      const response = await loginUser(data);
      login(response.data.token);
      navigate('/employees');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <div className="card form-card">
        <h2>Login</h2>

        <form onSubmit={handleSubmit}>
          <label>Username or email</label>
          <input
            type="text"
            value={identifier}
            onChange={function (e) { setIdentifier(e.target.value); }}
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={function (e) { setPassword(e.target.value); }}
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        <p className="message">
          No account? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;