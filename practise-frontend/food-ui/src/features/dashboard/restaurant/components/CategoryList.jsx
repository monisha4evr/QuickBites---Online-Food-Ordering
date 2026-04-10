import React from "react";
import noImage from "../../../../assets/images/no-image.jpg";
const CategoryList = ({
  categories = [],
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
}) => {
  return (
    <>
      <div className="restaurant-breadcrumb">
        <span>Home</span> / <span>Restaurant</span> / <span>Categories</span>
      </div>

      <div className="restaurant-table-box">
        <div className="restaurant-section-header">
          <h2>Categories</h2>
          <button className="restaurant-view-btn" onClick={onAddCategory}>
            + Add Category
          </button>
        </div>

        <table>
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              {/* <th>Restaurant</th> */}
              <th>Description</th>
              <th>Veg</th>
              <th>Display Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.length > 0 ? (
              categories.map((item) => (
                <tr key={item.id}>
                  <td>
                    {console.log(item.image)}
                    <img
                      src={item.image || noImage}
                      alt={item.name}
                      className="table-preview-image"
                      onError={(e) => {
                        e.target.src = noImage;
                      }}
                    />
                  </td>
                  <td>{item.name}</td>
                  {/* <td>{item.restaurant_name || item.restaurant}</td> */}
                  <td>{item.description || "-"}</td>
                  <td>{item.is_veg ? "Yes" : "No"}</td>
                  <td>{item.display_order}</td>
                  <td>
                    <span
                      className={item.is_active ? "active-text" : "inactive-text"}
                    >
                      {item.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="edit-btn"
                        onClick={() => onEditCategory(item)}
                      >
                        Edit
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() => onDeleteCategory(item.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="empty-text">
                  No categories found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default CategoryList;