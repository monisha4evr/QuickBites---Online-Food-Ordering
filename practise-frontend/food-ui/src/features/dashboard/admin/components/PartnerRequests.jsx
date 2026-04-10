import React from "react";

const PartnerRequests = ({ requests, onApprove, onReject, loadingRequests }) => {
  return (
    <>
      <div className="admin-breadcrumb">
        <span>Home</span> / <span>Admin</span> / <span>Partner Requests</span>
      </div>

      <div className="admin-table-box full-width">
        <div className="admin-section-header">
          <h2>Partner Requests</h2>
        </div>

        {loadingRequests ? (
          <p>Loading partner requests...</p>
        ) : requests.length === 0 ? (
          <p>No pending partner requests found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Owner</th>
                <th>Email</th>
                <th>Restaurant</th>
                <th>City</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((item) => (
                <tr key={item.id}>
                  <td>{item.owner_name}</td>
                  <td>{item.email}</td>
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
    </>
  );
};

export default PartnerRequests;