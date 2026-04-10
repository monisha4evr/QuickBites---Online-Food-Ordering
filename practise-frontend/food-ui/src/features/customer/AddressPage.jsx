import { useEffect, useState } from "react";
import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "../../api/customerApi";
import "./address-page.css";

const initialForm = {
  house_no: "",
  floor_no: "",
  street: "",
  city: "",
  pincode: "",
  is_default: false,
};

export default function AddressPage() {
  const [addresses, setAddresses] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAddresses();
      setAddresses(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to load addresses");
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.house_no.trim() ||
      !formData.street.trim() ||
      !formData.city.trim() ||
      !formData.pincode.trim()
    ) {
      setError("House no, street, city and pincode are required");
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setMessage("");

      const payload = {
        house_no: formData.house_no.trim(),
        floor_no: formData.floor_no || null,
        street: formData.street.trim(),
        city: formData.city.trim(),
        pincode: formData.pincode.trim(),
        is_default: formData.is_default,
      };

      if (editingId) {
        await updateAddress(editingId, payload);
        setMessage("Address updated successfully");
      } else {
        await addAddress(payload);
        setMessage("Address added successfully");
      }

      resetForm();
      fetchAddresses();
    } catch (err) {
      const apiError =
        err?.response?.data?.non_field_errors?.[0] ||
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        err?.response?.data?.[0] ||
        "Failed to save address";

      setError(apiError);
    } finally {
      setActionLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      house_no: item.house_no || "",
      floor_no: item.floor_no || "",
      street: item.street || "",
      city: item.city || "",
      pincode: item.pincode || "",
      is_default: item.is_default || false,
    });
    setError("");
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this address?")) return;

    try {
      setActionLoading(true);
      setError("");
      setMessage("");
      await deleteAddress(id);
      setMessage("Address deleted successfully");
      fetchAddresses();
      if (editingId === id) resetForm();
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to delete address");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSetDefault = async (id) => {
    try {
      setActionLoading(true);
      setError("");
      setMessage("");
      await setDefaultAddress(id);
      setMessage("Default address updated successfully");
      fetchAddresses();
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to update default address");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="address-page">
      <div className="container">
        <div className="address-header">
          <h1>My Addresses</h1>
          <p>Manage your delivery addresses</p>
        </div>

        {message ? <div className="address-alert success">{message}</div> : null}
        {error ? <div className="address-alert error">{error}</div> : null}

        <div className="address-layout">
          <form className="address-form-card" onSubmit={handleSubmit}>
            <h2>{editingId ? "Edit Address" : "Add New Address"}</h2>

            <div className="form-group">
              <label>House No</label>
              <input
                type="text"
                name="house_no"
                value={formData.house_no}
                onChange={handleChange}
                placeholder="Enter house no"
              />
            </div>

            <div className="form-group">
              <label>Floor No</label>
              <input
                type="number"
                name="floor_no"
                value={formData.floor_no}
                onChange={handleChange}
                placeholder="Enter floor no"
              />
            </div>

            <div className="form-group">
              <label>Street</label>
              <input
                type="text"
                name="street"
                value={formData.street}
                onChange={handleChange}
                placeholder="Enter street"
              />
            </div>

            <div className="form-group">
              <label>City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="Enter city"
              />
            </div>

            <div className="form-group">
              <label>Pincode</label>
              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                placeholder="Enter pincode"
              />
            </div>

            <label className="address-checkbox">
              <input
                type="checkbox"
                name="is_default"
                checked={formData.is_default}
                onChange={handleChange}
              />
              Set as default address
            </label>

            <div className="address-form-actions">
              <button
                type="submit"
                className="address-save-btn"
                disabled={actionLoading}
              >
                {actionLoading
                  ? "Saving..."
                  : editingId
                  ? "Update Address"
                  : "Add Address"}
              </button>

              {editingId ? (
                <button
                  type="button"
                  className="address-cancel-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>

          <div className="address-list-card">
            <h2>Saved Addresses</h2>

            {loading ? (
              <p>Loading addresses...</p>
            ) : addresses.length === 0 ? (
              <p>No addresses found.</p>
            ) : (
              <div className="address-cards">
                {addresses.map((item) => (
                  <div
                    className={`single-address-card ${
                      item.is_default ? "default-card" : ""
                    }`}
                    key={item.id}
                  >
                    <div className="address-card-top">
                      <h3>
                        {item.house_no}, {item.street}
                      </h3>
                      {item.is_default ? (
                        <span className="default-badge">Default</span>
                      ) : null}
                    </div>

                    <p>
                      {item.floor_no ? `Floor ${item.floor_no}, ` : ""}
                      {item.city} - {item.pincode}
                    </p>

                    <div className="address-card-actions">
                      <button onClick={() => handleEdit(item)}>Edit</button>

                      {!item.is_default ? (
                        <button onClick={() => handleSetDefault(item.id)}>
                          Make Default
                        </button>
                      ) : null}

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(item.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}