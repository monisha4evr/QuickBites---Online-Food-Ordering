import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getCustomerProfile,
  updateCustomerProfile,
} from "../../api/customerApi";
import "./profile-page.css";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  current_password: "",
  new_password: "",
  confirm_password: "",
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState(initialForm);
  const [originalData, setOriginalData] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCustomerProfile();

      const profileData = {
        name: data?.name || "",
        email: data?.email || "",
        phone: data?.phone || "",
      };

      setFormData((prev) => ({
        ...prev,
        ...profileData,
      }));
      setOriginalData(profileData);
    } catch (err) {
      if (err?.response?.status === 401) {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        localStorage.removeItem("user");
        window.dispatchEvent(new Event("authChanged"));
        navigate("/auth", { replace: true });
        return;
      }

      setError(err?.response?.data?.error || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError("Name is required");
      return false;
    }

    if (!formData.email.trim()) {
      setError("Email is required");
      return false;
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setError("Enter a valid email address");
      return false;
    }

    if (!formData.phone.trim()) {
      setError("Phone number is required");
      return false;
    }

    if (!/^\d{10}$/.test(formData.phone.trim())) {
      setError("Phone number must be 10 digits");
      return false;
    }

    const wantsPasswordChange =
      formData.current_password.trim() ||
      formData.new_password.trim() ||
      formData.confirm_password.trim();

    if (wantsPasswordChange) {
      if (!formData.current_password.trim()) {
        setError("Current password is required");
        return false;
      }

      if (!formData.new_password.trim()) {
        setError("New password is required");
        return false;
      }

      if (formData.new_password.trim().length < 6) {
        setError("New password must be at least 6 characters");
        return false;
      }

      if (!formData.confirm_password.trim()) {
        setError("Confirm password is required");
        return false;
      }

      if (formData.new_password.trim() !== formData.confirm_password.trim()) {
        setError("New password and confirm password do not match");
        return false;
      }
    }

    return true;
  };

  const handleEdit = () => {
    setIsEditing(true);
    setError("");
    setMessage("");
  };

  const handleCancel = () => {
    setFormData({
      name: originalData.name,
      email: originalData.email,
      phone: originalData.phone,
      current_password: "",
      new_password: "",
      confirm_password: "",
    });
    setShowPasswordSection(false);
    setIsEditing(false);
    setError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!validateForm()) return;

    try {
      setActionLoading(true);

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      };

      const passwordChanged =
        formData.current_password.trim() ||
        formData.new_password.trim() ||
        formData.confirm_password.trim();

      if (passwordChanged) {
        payload.current_password = formData.current_password.trim();
        payload.new_password = formData.new_password.trim();
        payload.confirm_password = formData.confirm_password.trim();
      }

      const response = await updateCustomerProfile(payload);
      const updatedProfile = response?.data || {};

      const finalProfile = {
        name: updatedProfile.name || payload.name,
        email: updatedProfile.email || payload.email,
        phone: updatedProfile.phone || payload.phone,
      };

      setFormData({
        ...finalProfile,
        current_password: "",
        new_password: "",
        confirm_password: "",
      });

      setOriginalData(finalProfile);

      const existingUser = JSON.parse(localStorage.getItem("user") || "null") || {};
      const updatedUser = {
        ...existingUser,
        name: finalProfile.name,
        email: finalProfile.email,
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));
      window.dispatchEvent(new Event("authChanged"));

      setShowPasswordSection(false);
      setIsEditing(false);

      if (passwordChanged) {
        setMessage("Profile and password updated successfully");
      } else {
        setMessage(response?.message || "Profile updated successfully");
      }
    } catch (err) {
      const apiError =
        err?.response?.data?.name?.[0] ||
        err?.response?.data?.email?.[0] ||
        err?.response?.data?.phone?.[0] ||
        err?.response?.data?.current_password?.[0] ||
        err?.response?.data?.new_password?.[0] ||
        err?.response?.data?.confirm_password?.[0] ||
        err?.response?.data?.non_field_errors?.[0] ||
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        "Failed to update profile";

      setError(apiError);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="container">
          <p className="profile-loading-text">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-header">
          <h1>My Profile</h1>
          <p>View and update your personal details</p>
        </div>

        {message ? <div className="profile-alert success">{message}</div> : null}
        {error ? <div className="profile-alert error">{error}</div> : null}

        <div className="profile-card">
          <div className="profile-card-top">
            <div>
              <h2>Profile Details</h2>
              <span>Keep your account information updated</span>
            </div>

            {!isEditing ? (
              <button className="profile-edit-btn" onClick={handleEdit}>
                Edit Profile
              </button>
            ) : null}
          </div>

          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="profile-form-grid">
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Enter your name"
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Enter your email"
                />
              </div>

              <div className="form-group full-width">
                <label>Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Enter your phone number"
                  maxLength={10}
                />
              </div>
            </div>

            {isEditing ? (
              <>
                <div className="password-toggle-row">
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPasswordSection((prev) => !prev)}
                  >
                    {showPasswordSection ? "Hide Password Change" : "Change Password"}
                  </button>
                </div>

                {showPasswordSection ? (
                  <div className="profile-password-box">
                    <h3>Change Password</h3>

                    <div className="profile-form-grid">

                        {/* CURRENT PASSWORD */}
                        <div className="form-group full-width password-field">
                        <label>Current Password</label>

                        <div className="password-input-wrapper">
                            <input
                            type={showCurrentPassword ? "text" : "password"}
                            name="current_password"
                            value={formData.current_password}
                            onChange={handleChange}
                            placeholder="Enter current password"
                            />

                            <span
                            className="eye-icon"
                            onClick={() => setShowCurrentPassword((prev) => !prev)}
                            >
                            {showCurrentPassword ? "🙈" : "👁"}
                            </span>
                        </div>
                        </div>

                        {/* NEW PASSWORD */}
                        <div className="form-group password-field">
                        <label>New Password</label>

                        <div className="password-input-wrapper">
                            <input
                            type={showNewPassword ? "text" : "password"}
                            name="new_password"
                            value={formData.new_password}
                            onChange={handleChange}
                            placeholder="Enter new password"
                            />

                            <span
                            className="eye-icon"
                            onClick={() => setShowNewPassword((prev) => !prev)}
                            >
                            {showNewPassword ? "🙈" : "👁"}
                            </span>
                        </div>
                        </div>

                        {/* CONFIRM PASSWORD */}
                        <div className="form-group password-field">
                        <label>Confirm Password</label>

                        <div className="password-input-wrapper">
                            <input
                            type={showConfirmPassword ? "text" : "password"}
                            name="confirm_password"
                            value={formData.confirm_password}
                            onChange={handleChange}
                            placeholder="Confirm new password"
                            />

                            <span
                            className="eye-icon"
                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                            >
                            {showConfirmPassword ? "🙈" : "👁"}
                            </span>
                        </div>
                        </div>

                    </div>
                    </div>
                ) : null}

                <div className="profile-actions">
                  <button
                    type="button"
                    className="profile-cancel-btn"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="profile-save-btn"
                    disabled={actionLoading}
                  >
                    {actionLoading ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </>
            ) : null}
          </form>
        </div>
      </div>
    </div>
  );
}