import React from "react";

const RestaurantsList = ({
  restaurants = [],
  onToggleStatus,
  actionLoading,
}) => {
  return (
    <>
      <div className="admin-breadcrumb">
        <span>Home</span> / <span>Admin</span> / <span>Restaurants</span>
      </div>

      <div className="admin-table-box full-width">
        <div className="admin-section-header">
          <h2>Restaurants</h2>
        </div>

        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>City</th>
              <th>Status</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {restaurants.length > 0 ? (
              restaurants.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.email}</td>
                  <td>{item.city}</td>

                  <td>
                    <span
                      className={
                        item.is_active
                          ? "status-badge success"
                          : "status-badge failed"
                      }
                    >
                      {item.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    {item.created_at
                      ? new Date(item.created_at).toLocaleDateString()
                      : "-"}
                  </td>

                  <td>
                    <button
                      className={
                        item.is_active
                          ? "deactivate-btn"
                          : "activate-btn"
                      }
                      onClick={() => onToggleStatus(item.id)}
                      disabled={actionLoading}
                    >
                      {item.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: "center" }}>
                  No restaurants found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default RestaurantsList;