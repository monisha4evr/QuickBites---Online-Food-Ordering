import React from "react";
import noImage from "../../../../assets/images/no-image.jpg";


const MenuItemList = ({
  menuItems = [],
  onAddMenuItem,
  onEditMenuItem,
  onDeleteMenuItem,
}) => {
  return (
    <>
      <div className="restaurant-breadcrumb">
        <span>Home</span> / <span>Restaurant</span> / <span>Menu Items</span>
      </div>

      <div className="restaurant-table-box">
        <div className="restaurant-section-header">
          <h2>Menu Items</h2>
          <button className="restaurant-view-btn" onClick={onAddMenuItem}>
            + Add Menu Item
          </button>
        </div>

        <table>
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Restaurant</th>
              <th>Category</th>
              <th>Description</th>
              <th>Price</th>
              <th>Veg</th>
              <th>Available</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {menuItems.length > 0 ? (
              menuItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    
                    <img
                      src={item.menu_image || noImage}
                      alt={item.name}
                      className="table-preview-image"
                      onError={(e) => {
                        e.target.src = noImage;
                        //  e.target.src = FALLBACK_IMAGE;
                      }}
                    />
                  </td>
                  <td>{item.name}</td>
                  <td>{item.restaurant_name || item.restaurant}</td>
                  <td>{item.category_name || item.category}</td>
                  <td>{item.description}</td>
                  <td>₹{item.price}</td>
                  <td>{item.is_veg ? "Yes" : "No"}</td>
                  <td>
                    <span
                      className={
                        item.is_available ? "active-text" : "inactive-text"
                      }
                    >
                      {item.is_available ? "Available" : "Unavailable"}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="edit-btn"
                        onClick={() => onEditMenuItem(item)}
                      >
                        Edit
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() => onDeleteMenuItem(item.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="empty-text">
                  No menu items found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default MenuItemList;