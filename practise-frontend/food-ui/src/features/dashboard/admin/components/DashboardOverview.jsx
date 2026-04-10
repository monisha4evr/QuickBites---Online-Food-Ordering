import React from "react";

const DashboardOverview = ({
  summary,
  recentRequests,
  recentRestaurants,
  onViewAllRequests,
  onViewAllRestaurants,
  onApprove,
  onReject,
  loadingRequests,
}) => {
  const totalStatusBase =
    summary.total_orders > 0 ? summary.total_orders : 1;

  const placedWidth = (summary.placed_orders / totalStatusBase) * 100;
  const confirmedWidth = (summary.confirmed_orders / totalStatusBase) * 100;
  const deliveredWidth = (summary.delivered_orders / totalStatusBase) * 100;
  const cancelledWidth = (summary.cancelled_orders / totalStatusBase) * 100;

  return (
    <>
      <div className="admin-breadcrumb">
        <span>Home</span> / <span>Admin</span> / <span>Dashboard</span>
      </div>

      <section className="admin-cards">
        <div className="admin-card">
          <h3>Total Restaurants</h3>
          <p>{summary.total_restaurants}</p>
        </div>

        <div className="admin-card">
          <h3>Pending Requests</h3>
          <p>{summary.pending_partner_requests}</p>
        </div>

        <div className="admin-card">
          <h3>Total Orders</h3>
          <p>{summary.total_orders}</p>
        </div>

        <div className="admin-card">
          <h3>Today Orders</h3>
          <p>{summary.today_orders}</p>
        </div>

        <div className="admin-card delivered-card">
          <h3>Delivered Orders</h3>
          <p>{summary.delivered_orders}</p>
        </div>

        <div className="admin-card cancelled-card">
          <h3>Cancelled Orders</h3>
          <p>{summary.cancelled_orders}</p>
        </div>
      </section>

      <section className="admin-dashboard-chart-section">
        <div className="admin-table-box full-width">
          <div className="admin-section-header">
            <h2>Order Status Summary</h2>
          </div>

          <div className="status-chart-list">
            <div className="status-chart-row">
              <div className="status-chart-label">
                <span>Placed</span>
                <strong>{summary.placed_orders}</strong>
              </div>
              <div className="status-chart-track">
                <div
                  className="status-chart-fill placed-fill"
                  style={{ width: `${placedWidth}%` }}
                ></div>
              </div>
            </div>

            <div className="status-chart-row">
              <div className="status-chart-label">
                <span>Confirmed</span>
                <strong>{summary.confirmed_orders}</strong>
              </div>
              <div className="status-chart-track">
                <div
                  className="status-chart-fill confirmed-fill"
                  style={{ width: `${confirmedWidth}%` }}
                ></div>
              </div>
            </div>

            <div className="status-chart-row">
              <div className="status-chart-label">
                <span>Delivered</span>
                <strong>{summary.delivered_orders}</strong>
              </div>
              <div className="status-chart-track">
                <div
                  className="status-chart-fill delivered-fill"
                  style={{ width: `${deliveredWidth}%` }}
                ></div>
              </div>
            </div>

            <div className="status-chart-row">
              <div className="status-chart-label">
                <span>Cancelled</span>
                <strong>{summary.cancelled_orders}</strong>
              </div>
              <div className="status-chart-track">
                <div
                  className="status-chart-fill cancelled-fill"
                  style={{ width: `${cancelledWidth}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="admin-table-section">
        <div className="admin-table-box">
          <div className="admin-section-header">
            <h2>Recent Partner Requests</h2>
            <button onClick={onViewAllRequests}>View All</button>
          </div>

          {loadingRequests ? (
            <p>Loading partner requests...</p>
          ) : recentRequests.length === 0 ? (
            <p>No pending partner requests found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Owner</th>
                  <th>Restaurant</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentRequests.map((item) => (
                  <tr key={item.id}>
                    <td>{item.owner_name}</td>
                    <td>{item.restaurant_name}</td>
                    <td>{item.city}</td>
                    <td>
                      <span className={`status-badge ${item.status}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>{item.created_at}</td>
                    <td>
                      {item.status === "pending" && (
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            className="approve-btn"
                            onClick={() => onApprove(item)}
                          >
                            Approve
                          </button>

                          <button
                            className="reject-btn"
                            onClick={() => onReject(item.id)}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="admin-table-box">
          <div className="admin-section-header">
            <h2>Recent Restaurants</h2>
            <button onClick={onViewAllRestaurants}>View All</button>
          </div>

          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>City</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentRestaurants.length > 0 ? (
                recentRestaurants.map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td>{item.email}</td>
                    <td>{item.city}</td>
                    <td>
                      <span
                        className={
                          item.is_active ? "active-text" : "inactive-text"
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
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center" }}>
                    No restaurants found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};

export default DashboardOverview;