import React from "react";

const AdminHeader = ({ title }) => {
  return (
    <header className="admin-header">
      <div>
        <h1>{title}</h1>
        <p>Welcome back, Admin</p>
      </div>
      <div className="admin-profile">A</div>
    </header>
  );
};

export default AdminHeader;