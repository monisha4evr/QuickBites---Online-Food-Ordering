import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

export default function SetPassword() {
  const { uid, token } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    password: "",
    confirm_password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setErrors((prev) => ({
      ...prev,
      [e.target.name]: "",
      general: "",
    }));
  };

  const validateForm = () => {
    let newErrors = {};

    if (!uid || !token) {
      newErrors.general = "Invalid password setup link";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!formData.confirm_password.trim()) {
      newErrors.confirm_password = "Confirm password is required";
    } else if (formData.password !== formData.confirm_password) {
      newErrors.confirm_password = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      setErrors({});
      setMessage("");

      const response = await axios.post(
        `http://127.0.0.1:8000/api/v1/user/set-password/${uid}/${token}/`,
        {
          password: formData.password,
          confirm_password: formData.confirm_password,
        }
      );

      setMessage(response.data.message || "Password set successfully");

      setTimeout(() => {
        navigate("/auth");
      }, 1500);
    } catch (error) {
      console.error("Set password error:", error);

      if (error.response?.data) {
        setErrors({
          general: error.response.data.error || "Something went wrong",
        });
      } else {
        setErrors({
          general: "Server error. Please try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.title}>Set Password</h2>
        <p style={styles.subtitle}>Create your account password</p>

        {message && <p style={styles.success}>{message}</p>}
        {errors.general && <p style={styles.error}>{errors.general}</p>}

        <form onSubmit={handleSubmit}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>New Password</label>
            <div style={styles.passwordWrapper}>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter new password"
                value={formData.password}
                onChange={handleChange}
                style={styles.passwordInput}
              />
              <span
                style={styles.eyeIcon}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? "🙈" : "👁"}
              </span>
            </div>
            {errors.password && <p style={styles.error}>{errors.password}</p>}
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Confirm Password</label>
            <div style={styles.passwordWrapper}>
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirm_password"
                placeholder="Confirm password"
                value={formData.confirm_password}
                onChange={handleChange}
                style={styles.passwordInput}
              />
              <span
                style={styles.eyeIcon}
                onClick={() => setShowConfirmPassword((prev) => !prev)}
              >
                {showConfirmPassword ? "🙈" : "👁"}
              </span>
            </div>
            {errors.confirm_password && (
              <p style={styles.error}>{errors.confirm_password}</p>
            )}
          </div>

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? "Setting Password..." : "Set Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #fff7ed, #ffedd5)",
    padding: "20px",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    background: "#fff",
    padding: "30px",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
  },
  title: {
    marginBottom: "8px",
    fontSize: "28px",
    fontWeight: "700",
    color: "#ea580c",
    textAlign: "center",
  },
  subtitle: {
    marginBottom: "24px",
    fontSize: "14px",
    color: "#6b7280",
    textAlign: "center",
  },
  inputGroup: {
    marginBottom: "18px",
  },
  label: {
    display: "block",
    marginBottom: "8px",
    fontSize: "14px",
    fontWeight: "600",
    color: "#374151",
  },
  passwordWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid #d1d5db",
    borderRadius: "10px",
    fontSize: "14px",
    outline: "none",
  },
  passwordInput: {
    width: "100%",
    padding: "12px 44px 12px 14px",
    border: "1px solid #d1d5db",
    borderRadius: "10px",
    fontSize: "14px",
    outline: "none",
  },
  eyeIcon: {
    position: "absolute",
    right: "14px",
    cursor: "pointer",
    fontSize: "18px",
    userSelect: "none",
  },
  button: {
    width: "100%",
    padding: "12px",
    background: "#f97316",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    marginTop: "8px",
  },
  error: {
    color: "crimson",
    fontSize: "13px",
    marginTop: "6px",
  },
  success: {
    color: "green",
    fontSize: "14px",
    marginBottom: "12px",
    textAlign: "center",
  },
};