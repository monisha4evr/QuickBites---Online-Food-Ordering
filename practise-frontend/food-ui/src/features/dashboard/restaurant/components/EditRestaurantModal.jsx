import React, { useEffect, useState } from "react";
import noImage from "../../../../assets/images/no-image.jpg";

const EditRestaurantModal = ({
  showModal,
  onClose,
  onSubmit,
  formData,
  setFormData,
  editingRestaurant,
  actionLoading,
}) => {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!showModal) return;

    if (formData.image instanceof File) {
      const objectUrl = URL.createObjectURL(formData.image);
      setPreviewUrl(objectUrl);

      return () => URL.revokeObjectURL(objectUrl);
    }

    if (editingRestaurant?.image) {
      setPreviewUrl(editingRestaurant.image);
    } else {
      setPreviewUrl("");
    }
  }, [formData.image, editingRestaurant, showModal]);

  if (!showModal) return null;

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (e.target.type === "file") {
      setFormData((prev) => ({
        ...prev,
        [name]: files[0] || null,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  return (
    <div className="modal-overlay">
      <div className="category-modal">
        <div className="modal-header">
          <h2>Edit Restaurant</h2>
          <button className="modal-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="text"
              name="email"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Restaurant Image</label>
            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleChange}
            />
          </div>

          <div className="image-preview-box">
            <img
              src={previewUrl || noImage}
              alt="Restaurant Preview"
              className="preview-image"
              onError={(e) => {
                e.target.src = noImage;
              }}
            />
          </div>
        </div>

        <div className="modal-footer">
          <button className="cancel-btn" onClick={onClose}>
            Cancel
          </button>

          <button
            className="submit-btn"
            onClick={onSubmit}
            disabled={actionLoading}
          >
            {actionLoading ? "Saving..." : "Update Restaurant"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditRestaurantModal;