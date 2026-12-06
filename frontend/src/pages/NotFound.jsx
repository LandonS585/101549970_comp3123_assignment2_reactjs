import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div className="container">
      <div className="card">
        <h2>Page not found</h2>
        <p>The page you are looking for does not exist.</p>
        <Link to="/employees">Go to employees</Link>
      </div>
    </div>
  );
}

export default NotFound;