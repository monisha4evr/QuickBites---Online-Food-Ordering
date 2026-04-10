import React from "react";

const CustomersList = ({ customers }) => {
  return (
    <>
      <div className="admin-breadcrumb">
        <span>Home</span> / <span>Admin</span> / <span>Customers</span>
      </div>

      <div className="admin-table-box full-width">
        <div className="admin-section-header">
          <h2>Customers</h2>
        </div>

        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Joined Date</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.email}</td>
                <td>{item.phone}</td>
                <td>{item.joined_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default CustomersList;