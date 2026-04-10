import React from "react";
import logo from "../../../../assets/images/logoblack.jpeg";

const AdminSidebar = ({ activeSection, setActiveSection, handleLogout }) => {
  return (
    <aside className="admin-sidebar">
      <div
        className="admin-logo"
        style={{ display: "flex", alignItems: "center", gap: "8px" }}
      >
        <img
          src={logo}
          alt="QuickBites Logo"
          style={{
            width: "auto",
            height: "50px",
            objectFit: "contain",
            borderRadius: "50px",
          }}
        />
        <span style={{ fontWeight: 700, fontSize: "20px", margin: "-15px" }}>
          QuickBites Admin
        </span>
      </div>

      <nav className="admin-menu">
        <button
          className={`admin-menu-item ${
            activeSection === "dashboard" ? "active" : ""
          }`}
          onClick={() => setActiveSection("dashboard")}
        >
          Dashboard
        </button>

        <button
          className={`admin-menu-item ${
            activeSection === "partner_requests" ? "active" : ""
          }`}
          onClick={() => setActiveSection("partner_requests")}
        >
          Partner Requests
        </button>

        <button
          className={`admin-menu-item ${
            activeSection === "restaurants" ? "active" : ""
          }`}
          onClick={() => setActiveSection("restaurants")}
        >
          Restaurants
        </button>

        <button
          className={`admin-menu-item ${
            activeSection === "orders" ? "active" : ""
          }`}
          onClick={() => setActiveSection("orders")}
        >
          Orders
        </button>

        <button className="admin-menu-item logout" onClick={handleLogout}>
          Logout
        </button>
      </nav>
    </aside>
  );
};

export default AdminSidebar;