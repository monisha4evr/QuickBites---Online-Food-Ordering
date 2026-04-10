import React from "react";

const ApprovePartnerModal = ({
  showModal,
  selectedRequest,
  formData,
  setFormData,
  onSubmit,
  onClose,
  actionLoading,
}) => {
  if (!showModal) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>Approve Partner</h3>

        {selectedRequest && (
          <p style={{ marginBottom: "12px" }}>
            Approving: <strong>{selectedRequest.restaurant_name}</strong>
          </p>
        )}

        <input
          type="text"
          placeholder="Description"
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
        />

        <input
          type="text"
          placeholder="Address"
          value={formData.address}
          onChange={(e) =>
            setFormData({ ...formData, address: e.target.value })
          }
        />

        <input
          type="text"
          placeholder="Pincode"
          value={formData.pincode}
          onChange={(e) =>
            setFormData({ ...formData, pincode: e.target.value })
          }
        />

        <label style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "10px" }}>
          <input
            type="checkbox"
            checked={formData.is_veg_only}
            onChange={(e) =>
              setFormData({ ...formData, is_veg_only: e.target.checked })
            }
          />
          Veg Only Restaurant
        </label>

        <div className="modal-actions">
          <button
            className="approve-btn"
            onClick={onSubmit}
            disabled={actionLoading}
          >
            {actionLoading ? "Submitting..." : "Submit"}
          </button>

          <button
            className="reject-btn"
            onClick={onClose}
            disabled={actionLoading}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApprovePartnerModal;