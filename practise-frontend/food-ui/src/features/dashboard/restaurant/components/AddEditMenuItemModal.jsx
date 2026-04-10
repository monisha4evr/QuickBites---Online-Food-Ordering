import React, { useEffect, useState } from "react";
import noImage from "../../../../assets/images/no-image.jpg";
const FALLBACK_IMAGE =
  "https://via.placeholder.com/160x100?text=No+Image";

const AddEditMenuItemModal = ({
  showModal,
  onClose,
  onSubmit,
  formData,
  setFormData,
  restaurants = [],
  categories = [],
  editingMenuItem,
  actionLoading,
}) => {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!showModal) return;

    if (formData.menu_image instanceof File) {
      const objectUrl = URL.createObjectURL(formData.menu_image);
      setPreviewUrl(objectUrl);

      return () => URL.revokeObjectURL(objectUrl);
    }

    if (editingMenuItem?.menu_image) {
      setPreviewUrl(editingMenuItem.menu_image);
    } else {
      setPreviewUrl("");
    }
  }, [formData.menu_image, editingMenuItem, showModal]);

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

  const filteredCategories = categories.filter(
    (item) => String(item.restaurant) === String(formData.restaurant)
  );

  return (
    <div className="modal-overlay">
      <div className="category-modal">
        <div className="modal-header">
          <h2>{editingMenuItem ? "Edit Menu Item" : "Add Menu Item"}</h2>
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
              onChange={(e) => {
                setFormData((prev) => ({
                  ...prev,
                  restaurant: e.target.value,
                  category: "",
                }));
              }}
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
            <label>Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">Select Category</option>
              {filteredCategories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Menu Item Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter menu item name"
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
            <label>Price</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="Enter price"
              step="0.01"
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
              Veg Item
            </label>
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                name="is_available"
                checked={formData.is_available}
                onChange={handleChange}
              />
              Available
            </label>
          </div>

          <div className="form-group">
            <label>Menu Image</label>
            <input
              type="file"
              name="menu_image"
              accept="image/*"
              onChange={handleChange}
            />
          </div>

          <div className="image-preview-box">
            <img
              src={previewUrl || noImage }
              alt="Menu Preview"
              className="preview-image"
              onError={(e) => {
                e.target.src = noImage;
                //e.target.src = FALLBACK_IMAGE;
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
              : editingMenuItem
              ? "Update Menu Item"
              : "Add Menu Item"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddEditMenuItemModal;