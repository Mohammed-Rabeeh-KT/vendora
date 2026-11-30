import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { loginUser, registerUser, clearAuthError } from "../features/auth/authSlice";

function Login() {
  const [isSignup, setIsSignup] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { token, loading, error } = useSelector((state) => state.auth);

  // Redirect back to the page user originally tried to visit (or home)
  const from = location.state?.from?.pathname || "/";

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm();

  const passwordValue = watch("password");

  useEffect(() => {
    if (token) {
      navigate(from, { replace: true });
    }
  }, [token, navigate, from]);

  const toggleMode = () => {
    setIsSignup((prev) => !prev);
    dispatch(clearAuthError());
    reset();
  };

  const onSubmit = (formData) => {
    if (isSignup) {
      const { name, email, password } = formData;
      dispatch(registerUser({ name, email, password }));
    } else {
      const { email, password } = formData;
      dispatch(loginUser({ email, password }));
    }
  };

  return (
    <div className="form-wrapper">
      <div className="card form-card">
        <h2>{isSignup ? "Create Vendora Account" : "Welcome Back"}</h2>
        <p className="muted" style={{ marginBottom: "1.5rem" }}>
          {isSignup
            ? "Join Vendora to buy and sell items effortlessly."
            : "Sign in to list products and complete checkout."}
        </p>

        {error && (
          <div className="error-banner" style={{ marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {isSignup && (
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="e.g., Alex Mercer"
                {...register("name", {
                  required: "Name is required",
                  minLength: { value: 2, message: "Name must be at least 2 characters" },
                })}
              />
              {errors.name && <p className="error-text">{errors.name.message}</p>}
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address",
                },
              })}
            />
            {errors.email && <p className="error-text">{errors.email.message}</p>}
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              {...register("password", {
                required: "Password is required",
                minLength: { value: 6, message: "Minimum 6 characters required" },
              })}
            />
            {errors.password && <p className="error-text">{errors.password.message}</p>}
          </div>

          {isSignup && (
            <div className="form-group">
              <label>Confirm Password</label>
              <input
                type="password"
                placeholder="••••••••"
                {...register("confirmPassword", {
                  required: "Please confirm your password",
                  validate: (value) => value === passwordValue || "Passwords do not match",
                })}
              />
              {errors.confirmPassword && (
                <p className="error-text">{errors.confirmPassword.message}</p>
              )}
            </div>
          )}

          <button
            type="submit"
            className="btn-primary"
            style={{ width: "100%", marginTop: "0.5rem" }}
            disabled={loading}
          >
            {loading ? "Please wait..." : isSignup ? "Sign Up" : "Login"}
          </button>
        </form>

        <p className="muted" style={{ textAlign: "center", marginTop: "1.25rem" }}>
          {isSignup ? "Already have an account? " : "New to Vendora? "}
          <button type="button" className="link-btn" onClick={toggleMode}>
            {isSignup ? "Login" : "Create Account"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default Login;
