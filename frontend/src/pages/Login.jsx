
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const successMessage = location.state?.message;

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(formData.email, formData.password);

      const redirectTo = location.state?.from;

      if (redirectTo) {
        navigate(
          `${redirectTo.pathname}${redirectTo.search}${redirectTo.hash}`,
          { replace: true }
        );
      } else if (data.user.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-shell">

        {/* Left visual panel */}
        <section className="auth-visual">
          <Link to="/" className="auth-brand">
            <span className="auth-brand-icon">E</span>
            <span>
              <span className="auth-brand-event">Event</span>{' '}
              <span className="auth-brand-name">
                Ticket Booking System
              </span>
            </span>
          </Link>

          <div className="auth-visual-content">
            <span className="auth-eyebrow">
              YOUR NEXT EXPERIENCE STARTS HERE
            </span>

            <h1>
              Moments worth
              <br />
              <span>remembering.</span>
            </h1>

            <p>
              Discover exciting events, find your people, and
              make memories that last. Your next great experience
              is just a few clicks away.
            </p>

            <div className="auth-visual-stats">
              <div>
                <strong>Discover</strong>
                <span>New experiences</span>
              </div>

              <div>
                <strong>Connect</strong>
                <span>With your community</span>
              </div>

              <div>
                <strong>Experience</strong>
                <span>Unforgettable moments</span>
              </div>
            </div>
          </div>

          <div className="auth-visual-bottom">
            <span className="auth-orbit orbit-one"></span>
            <span className="auth-orbit orbit-two"></span>
            <span className="auth-orbit orbit-three"></span>
            <span>Find your next favourite moment.</span>
          </div>
        </section>

        {/* Right login panel */}
        <section className="auth-form-panel">
          <div className="auth-form-content">

            <Link to="/" className="auth-back-home">
              <span>←</span> Back to Home
            </Link>

            <Link to="/" className="auth-mobile-brand">
              <span className="auth-brand-icon">E</span>
              <span>
                <span className="auth-brand-event">Event</span>{' '}
                <span className="auth-brand-name">
                  Ticket Booking System
                </span>
              </span>
            </Link>

            <div className="auth-heading">
              <span className="auth-welcome-label">
                WELCOME BACK
              </span>

              <h2>Sign in to your account</h2>

              <p>
                Good to see you again! Enter your details to continue.
              </p>
            </div>

            {successMessage && (
              <div className="auth-alert auth-success" role="status">
                <span>✓</span>
                {successMessage}
              </div>
            )}

            {error && (
              <div className="auth-alert auth-error" role="alert">
                <span>!</span>
                {error}
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="email">Email address</label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-field">
                <div className="auth-label-row">
                  <label htmlFor="password">Password</label>
                </div>

                <div className="auth-password-wrap">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                        <path d="M9.9 5.2A11 11 0 0121 12s-3 6-9 6a9 9 0 01-4-.9M6.2 6.2C3.9 7.7 2 12 2 12s3 6 10 6" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="auth-spinner"></span>
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <span className="auth-button-arrow">→</span>
                  </>
                )}
              </button>
            </form>

            <div className="auth-divider">
              <span>NEW TO EVENT TICKETING?</span>
            </div>

            <p className="auth-footer">
              Don't have an account?{' '}
              <Link to="/register">Create an account</Link>
            </p>

            <p className="auth-secure-note">
              <span>✦</span> Your account details are securely handled.
            </p>

          </div>
        </section>
      </div>
    </main>
  );
}

export default Login;
