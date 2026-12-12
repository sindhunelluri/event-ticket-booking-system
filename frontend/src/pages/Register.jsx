import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });

    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      await register(
        formData.name,
        formData.email,
        formData.password
      );

      navigate('/login', {
        state: {
          message: 'Registration successful! Please log in.',
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderPasswordIcon = (visible) => (
    visible ? (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
        <path d="M9.9 5.2A11 11 0 0121 12s-3 6-9 6a9 9 0 01-4-.9M6.2 6.2C3.9 7.7 2 12 2 12s3 6 10 6" />
      </svg>
    ) : (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )
  );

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
              BE PART OF SOMETHING EXCITING
            </span>

            <h1>
              Your next
              <br />
              <span>great story</span>
              <br />
              starts here.
            </h1>

            <p>
              Create your account and explore experiences worth
              sharing. Discover events, book your tickets, and
              make every moment count.
            </p>

            <div className="auth-visual-stats">
              <div>
                <strong>Discover</strong>
                <span>Explore exciting events</span>
              </div>

              <div>
                <strong>Book</strong>
                <span>Reserve your tickets easily</span>
              </div>

              <div>
                <strong>Enjoy</strong>
                <span>Make unforgettable memories</span>
              </div>
            </div>
          </div>

          <div className="auth-visual-bottom">
            <span className="auth-orbit orbit-one"></span>
            <span className="auth-orbit orbit-two"></span>
            <span className="auth-orbit orbit-three"></span>
            <span>Every great experience begins with a first step.</span>
          </div>
        </section>

        {/* Right registration panel */}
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
                CREATE YOUR ACCOUNT
              </span>

              <h2>Join the experience</h2>

              <p>
                Sign up to discover events and book your tickets.
              </p>
            </div>

            {error && (
              <div className="auth-alert auth-error" role="alert">
                <span>!</span>
                {error}
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="name">Full name</label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>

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
                <label htmlFor="password">Password</label>

                <div className="auth-password-wrap">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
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
                    {renderPasswordIcon(showPassword)}
                  </button>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="confirmPassword">
                  Confirm password
                </label>

                <div className="auth-password-wrap">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                  >
                    {renderPasswordIcon(showConfirmPassword)}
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
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Account
                    <span className="auth-button-arrow">→</span>
                  </>
                )}
              </button>
            </form>

            <div className="auth-divider">
              <span>ALREADY A MEMBER?</span>
            </div>

            <p className="auth-footer">
              Already have an account?{' '}
              <Link to="/login">Sign in</Link>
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

export default Register;