import React, { useEffect, useState } from "react";

const PendingPartnerRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    description: "",
    address: "",
    pincode: "",
    is_veg_only: false,
  });

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const fetchPendingRequests = async () => {
    try {
      setLoading(true);

      const response = await fetch("http://127.0.0.1:8000/partner/request/pending/", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access")}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setRequests(data);
      } else {
        setMessage(data.error || "Failed to fetch requests");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      setMessage("Server error while fetching requests");
    } finally {
      setLoading(false);
    }
  };

  const openApproveModal = (request) => {
    setSelectedRequest(request);
    setFormData({
      description: "",
      address: "",
      pincode: "",
      is_veg_only: false,
    });
    setShowModal(true);
    setMessage("");
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedRequest(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleApprove = async (e) => {
    e.preventDefault();

    if (!selectedRequest) return;

    try {
      setLoading(true);
      setMessage("");

      const payload = {
        description: formData.description,
        address: formData.address,
        pincode: formData.pincode ? parseInt(formData.pincode) : null,
        is_veg_only: formData.is_veg_only,
      };

      const response = await fetch(
        `http://127.0.0.1:8000/partner/request/${selectedRequest.id}/approve/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("access")}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage("Partner request approved successfully");
        setShowModal(false);
        setSelectedRequest(null);
        fetchPendingRequests();
      } else {
        setMessage(data.error || "Approval failed");
      }
    } catch (error) {
      console.error("Approve error:", error);
      setMessage("Server error while approving");
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (id) => {
    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(`http://127.0.0.1:8000/partner/request/${id}/reject/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access")}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Partner request rejected successfully");
        fetchPendingRequests();
      } else {
        setMessage(data.error || "Reject failed");
      }
    } catch (error) {
      console.error("Reject error:", error);
      setMessage("Server error while rejecting");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Pending Partner Requests</h2>

      {message && <p style={styles.message}>{message}</p>}

      {loading && <p>Loading...</p>}

      {!loading && requests.length === 0 && <p>No pending requests found</p>}

      {!loading &&
        requests.length > 0 &&
        requests.map((item) => (
          <div key={item.id} style={styles.card}>
            <p><strong>Owner Name:</strong> {item.owner_name}</p>
            <p><strong>Email:</strong> {item.email}</p>
            <p><strong>Restaurant Name:</strong> {item.restaurant_name}</p>
            <p><strong>City:</strong> {item.city}</p>
            <p><strong>Status:</strong> {item.status}</p>

            <div style={styles.buttonGroup}>
              <button style={styles.approveBtn} onClick={() => openApproveModal(item)}>
                Approve
              </button>
              <button style={styles.rejectBtn} onClick={() => handleReject(item.id)}>
                Reject
              </button>
            </div>
          </div>
        ))}

      {showModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3>Approve Partner Request</h3>

            <form onSubmit={handleApprove}>
              <div style={styles.inputGroup}>
                <label>Description</label>
                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter description"
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label>Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter address"
                  style={styles.textarea}
                />
              </div>

              <div style={styles.inputGroup}>
                <label>Pincode</label>
                <input
                  type="number"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="Enter pincode"
                  style={styles.input}
                />
              </div>

              <div style={styles.checkboxGroup}>
                <input
                  type="checkbox"
                  name="is_veg_only"
                  checked={formData.is_veg_only}
                  onChange={handleChange}
                />
                <label style={{ marginLeft: "8px" }}>Veg Only</label>
              </div>

              <div style={styles.buttonGroup}>
                <button type="submit" style={styles.approveBtn}>
                  Submit Approval
                </button>
                <button type="button" style={styles.cancelBtn} onClick={closeModal}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PendingPartnerRequests;

const styles = {
  container: {
    padding: "30px",
    background: "#f8fafc",
    minHeight: "100vh",
  },
  heading: {
    marginBottom: "20px",
    color: "#0f172a",
  },
  message: {
    marginBottom: "15px",
    color: "green",
    fontWeight: "bold",
  },
  card: {
    background: "#fff",
    padding: "20px",
    marginBottom: "15px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
  },
  buttonGroup: {
    marginTop: "15px",
    display: "flex",
    gap: "10px",
  },
  approveBtn: {
    background: "#16a34a",
    color: "#fff",
    border: "none",
    padding: "10px 16px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  rejectBtn: {
    background: "#dc2626",
    color: "#fff",
    border: "none",
    padding: "10px 16px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  cancelBtn: {
    background: "#64748b",
    color: "#fff",
    border: "none",
    padding: "10px 16px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    background: "#fff",
    padding: "25px",
    borderRadius: "10px",
    width: "400px",
  },
  inputGroup: {
    marginBottom: "15px",
    display: "flex",
    flexDirection: "column",
  },
  input: {
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #cbd5e1",
    marginTop: "5px",
  },
  textarea: {
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #cbd5e1",
    marginTop: "5px",
    minHeight: "80px",
  },
  checkboxGroup: {
    display: "flex",
    alignItems: "center",
    marginBottom: "15px",
  },
};