import React, { useEffect, useState } from "react";

import noImage from "../../../../assets/images/no-image.jpg";


const AddEditCategoryModal = ({
  showModal,
  onClose,
  onSubmit,
  formData,
  setFormData,
  restaurants = [],
  editingCategory,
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

    if (editingCategory?.image) {
      setPreviewUrl(editingCategory.image);
    } else {
      setPreviewUrl("");
    }
  }, [formData.image, editingCategory, showModal]);

  if (!showModal) return null;

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    if (type === "checkbox") {
      setFormData((prev) => ({
        ...prev,
        [name]: checked,
      }));
    } else if (type === "file") {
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
          <h2>{editingCategory ? "Edit Category" : "Add Category"}</h2>
          <button className="modal-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label>Restaurant</label>
            <select
              name="restaurant"
              value={formData.restaurant}
              onChange={handleChange}
            >
              <option value="">Select Restaurant</option>
              {restaurants.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Category Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter category name"
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter description"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Display Order</label>
            <input
              type="number"
              name="display_order"
              value={formData.display_order}
              onChange={handleChange}
              placeholder="Enter display order"
            />
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                name="is_veg"
                checked={formData.is_veg}
                onChange={handleChange}
              />
              Veg Category
            </label>
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                name="is_active"
                checked={formData.is_active}
                onChange={handleChange}
              />
              Active
            </label>
          </div>

          <div className="form-group">
            <label>Category Image</label>
            <input type="file" name="image" accept="image/*" onChange={handleChange} />
          </div>

          <div className="image-preview-box">
            <img
              src={previewUrl || noImage}
              alt="Category Preview"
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
          <button className="submit-btn" onClick={onSubmit} disabled={actionLoading}>
            {actionLoading
              ? "Saving..."
              : editingCategory
              ? "Update Category"
              : "Add Category"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddEditCategoryModal;