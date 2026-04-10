import React, { useState } from "react";
import "../../auth/authpage.css";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../../api/axios";

const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isActive, setIsActive] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterConfirmPassword, setShowRegisterConfirmPassword] = useState(false);

  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
  });

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [registerErrors, setRegisterErrors] = useState({});
  const [loginErrors, setLoginErrors] = useState({});

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setRegisterErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setLoginErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateRegister = () => {
    let errors = {};

    if (!registerData.name.trim()) {
      errors.name = "Name is required";
    }

    if (!registerData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(registerData.email)) {
      errors.email = "Enter a valid email";
    }

    if (!registerData.phone.trim()) {
      errors.phone = "Phone is required";
    } else if (!/^[0-9]{10}$/.test(registerData.phone)) {
      errors.phone = "Phone must be 10 digits";
    }

    if (!registerData.password.trim()) {
      errors.password = "Password is required";
    } else if (registerData.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    if (!registerData.confirm_password.trim()) {
      errors.confirm_password = "Confirm password is required";
    } else if (registerData.password !== registerData.confirm_password) {
      errors.confirm_password = "Password and confirm password do not match";
    }

    setRegisterErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateLogin = () => {
    let errors = {};

    if (!loginData.email.trim()) {
      errors.email = "Email is required";
    }

    if (!loginData.password.trim()) {
      errors.password = "Password is required";
    }

    setLoginErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!validateRegister()) return;

    try {
      setLoading(true);

      const payload = {
        name: registerData.name.trim(),
        email: registerData.email.trim(),
        phone: registerData.phone.trim(),
        password: registerData.password,
      };

      await api.post("user/sign_up/", payload, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      setMessage("Registration successful. Please login.");

      setRegisterData({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirm_password: "",
      });

      setRegisterErrors({});
      setShowRegisterPassword(false);
      setShowRegisterConfirmPassword(false);

      setIsActive(false);
      setLoginData({
        email: payload.email,
        password: "",
      });
    } catch (error) {
      if (error.response?.data) {
        const data = error.response.data;

        setRegisterErrors({
          name: Array.isArray(data.name) ? data.name[0] : "",
          email: Array.isArray(data.email) ? data.email[0] : "",
          phone: Array.isArray(data.phone) ? data.phone[0] : "",
          password: Array.isArray(data.password) ? data.password[0] : "",
        });

        setMessage(
          data.message ||
            data.email?.[0] ||
            data.phone?.[0] ||
            data.password?.[0] ||
            "Registration failed"
        );
      } else {
        setMessage("Server error during registration");
      }

      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!validateLogin()) return;

    try {
      setLoading(true);

      const response = await api.post("user/sign_in/", loginData, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = response.data;

      localStorage.setItem("access", data.access);
      localStorage.setItem("refresh", data.refresh);
      localStorage.setItem("user", JSON.stringify(data.user));

      window.dispatchEvent(new Event("authChanged"));

      setMessage("Login successful");

      if (location.state?.from) {
        navigate(location.state.from, { replace: true });
      } else {
        if (data.user.role === "admin") {
          navigate("/admin/dashboard");
        } else if (data.user.role === "restaurant_owner") {
          navigate("/restaurant/dashboard");
        } else {
          navigate("/customer/restaurants");
        }
      }
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data.message || "Invalid credentials");
      } else {
        setMessage("Server error during login");
      }
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className={`auth-container ${isActive ? "active" : ""}`}>
        <div className="auth-form-box auth-login">
          <form onSubmit={handleLoginSubmit}>
            <h1>Sign In</h1>
            <p className="auth-subtitle">Welcome back! Please login to continue</p>

            <div className="auth-input-box">
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={loginData.email}
                onChange={handleLoginChange}
              />
              {loginErrors.email && (
                <span className="auth-error">{loginErrors.email}</span>
              )}
            </div>

            <div className="auth-input-box auth-password-box">
              <input
                type={showLoginPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={loginData.password}
                onChange={handleLoginChange}
              />
              <span
                className="auth-eye-icon"
                onClick={() => setShowLoginPassword((prev) => !prev)}
              >
                {showLoginPassword ? "🙈" : "👁"}
              </span>
              {loginErrors.password && (
                <span className="auth-error">{loginErrors.password}</span>
              )}
            </div>

            <button type="submit" disabled={loading}>
              {loading ? "Please wait..." : "Sign In"}
            </button>
          </form>
        </div>

        <div className="auth-form-box auth-register">
          <form onSubmit={handleRegisterSubmit}>
            <h1>Create Account</h1>
            <p className="auth-subtitle">
              Join us and start ordering your favorite food
            </p>

            <div className="auth-input-box">
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={registerData.name}
                onChange={handleRegisterChange}
              />
              {registerErrors.name && (
                <span className="auth-error">{registerErrors.name}</span>
              )}
            </div>

            <div className="auth-input-box">
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={registerData.email}
                onChange={handleRegisterChange}
              />
              {registerErrors.email && (
                <span className="auth-error">{registerErrors.email}</span>
              )}
            </div>

            <div className="auth-input-box">
              <input
                type="text"
                name="phone"
                placeholder="Phone Number"
                value={registerData.phone}
                onChange={handleRegisterChange}
                maxLength={10}
              />
              {registerErrors.phone && (
                <span className="auth-error">{registerErrors.phone}</span>
              )}
            </div>

            <div className="auth-input-box auth-password-box">
              <input
                type={showRegisterPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={registerData.password}
                onChange={handleRegisterChange}
              />
              <span
                className="auth-eye-icon"
                onClick={() => setShowRegisterPassword((prev) => !prev)}
              >
                {showRegisterPassword ? "🙈" : "👁"}
              </span>
              {registerErrors.password && (
                <span className="auth-error">{registerErrors.password}</span>
              )}
            </div>

            <div className="auth-input-box auth-password-box">
              <input
                type={showRegisterConfirmPassword ? "text" : "password"}
                name="confirm_password"
                placeholder="Confirm Password"
                value={registerData.confirm_password}
                onChange={handleRegisterChange}
              />
              <span
                className="auth-eye-icon"
                onClick={() => setShowRegisterConfirmPassword((prev) => !prev)}
              >
                {showRegisterConfirmPassword ? "🙈" : "👁"}
              </span>
              {registerErrors.confirm_password && (
                <span className="auth-error">{registerErrors.confirm_password}</span>
              )}
            </div>

            <button type="submit" disabled={loading}>
              {loading ? "Please wait..." : "Sign Up"}
            </button>
          </form>
        </div>

        <div className="auth-toggle-box">
          <div className="auth-toggle-panel auth-toggle-left">
            <h1>Hello, Friend!</h1>
            <p>Don't have an account yet?</p>
            <button
              type="button"
              className="auth-toggle-btn"
              onClick={() => {
                setIsActive(true);
                setMessage("");
              }}
            >
              Sign Up
            </button>
          </div>

          <div className="auth-toggle-panel auth-toggle-right">
            <h1>Welcome Back!</h1>
            <p>Already have an account?</p>
            <button
              type="button"
              className="auth-toggle-btn"
              onClick={() => {
                setIsActive(false);
                setMessage("");
              }}
            >
              Sign In
            </button>
          </div>
        </div>
      </div>

      {message && <div className="auth-global-message">{message}</div>}
    </div>
  );
};

export default AuthPage;