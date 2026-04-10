import React from "react";

const RestaurantOverview = ({
  summary,
  totalRevenue,
  recentRestaurants,
  recentCategories,
  recentMenuItems,
  onViewRestaurants,
  onViewCategories,
  onViewMenuItems,
}) => {
  return (
    <>
      <div className="restaurant-breadcrumb">
        <span>Home</span> / <span>Restaurant</span> / <span>Dashboard</span>
      </div>

      <div className="restaurant-grid">
        <div className="restaurant-card">
          <h3>Total Restaurants</h3>
          <p>{summary.total_restaurants}</p>
        </div>
        <div className="restaurant-card revenue-card">
          <h3>This Month Revenue</h3>
          <p>₹ {totalRevenue?.toLocaleString() || 0}</p>
        </div>
        <div className="restaurant-card">
          <h3>Total Categories</h3>
          <p>{summary.total_categories}</p>
        </div>
        <div className="restaurant-card">
          <h3>Total Menu Items</h3>
          <p>{summary.total_menu_items}</p>
        </div>
        <div className="restaurant-card">
          <h3>Active Menu Items</h3>
          <p>{summary.active_menu_items}</p>
        </div>
      </div>

      <div className="restaurant-table-box">
        <div className="restaurant-section-header">
          <h2>Recent Restaurants</h2>
          <button className="restaurant-view-btn" onClick={onViewRestaurants}>
            View All
          </button>
        </div>

        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>City</th>
              <th>Status</th>
              <th>Created Date</th>
            </tr>
          </thead>
          <tbody>
            {recentRestaurants.length > 0 ? (
              recentRestaurants.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.city}</td>
                  <td>
                    <span
                      className={
                        item.status === "approved"
                          ? "status-approved"
                          : item.status === "pending"
                          ? "status-pending"
                          : "status-rejected"
                      }
                    >
                      {item.status}
                    </span>
                  </td>
                  <td>
                    {item.created_at
                      ? new Date(item.created_at).toLocaleDateString()
                      : "-"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="empty-text">
                  No restaurants found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="restaurant-table-box">
        <div className="restaurant-section-header">
          <h2>Recent Categories</h2>
          <button className="restaurant-view-btn" onClick={onViewCategories}>
            View All
          </button>
        </div>

        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Restaurant</th>
              <th>Veg</th>
              <th>Created Date</th>
            </tr>
          </thead>
          <tbody>
            {recentCategories.length > 0 ? (
              recentCategories.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.restaurant}</td>
                  <td>{item.is_veg ? "Yes" : "No"}</td>
                  <td>
                    {item.created_at
                      ? new Date(item.created_at).toLocaleDateString()
                      : "-"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="empty-text">
                  No categories found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="restaurant-table-box">
        <div className="restaurant-section-header">
          <h2>Recent Menu Items</h2>
          <button className="restaurant-view-btn" onClick={onViewMenuItems}>
            View All
          </button>
        </div>

        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Restaurant</th>
              <th>Category</th>
              <th>Price</th>
              <th>Available</th>
            </tr>
          </thead>
          <tbody>
            {recentMenuItems.length > 0 ? (
              recentMenuItems.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.restaurant}</td>
                  <td>{item.category}</td>
                  <td>₹{item.price}</td>
                  <td>
                    <span
                      className={
                        item.is_available ? "active-text" : "inactive-text"
                      }
                    >
                      {item.is_available ? "Available" : "Unavailable"}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="empty-text">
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

export default RestaurantOverview;