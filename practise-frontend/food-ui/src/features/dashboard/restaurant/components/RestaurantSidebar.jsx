import React from "react";
import logo from "../../../../assets/images/logoblack.jpeg";

const RestaurantSidebar = ({
  activeSection,
  setActiveSection,
  handleLogout,
}) => {
  return (
    <aside className="restaurant-sidebar">
      
      <div
        className="restaurant-brand"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          padding: "10px",
        }}
      >
        <img
          src={logo}
          alt="QuickBites Logo"
          style={{
            width: "50px",
            height: "50px",
            objectFit: "contain",
            borderRadius: "50%",
          }}
        />

        <span
          style={{
            fontWeight: 700,
            fontSize: "20px",
            margin: 0, // 🔥 remove negative margin
          }}
        >
          Restaurant
        </span>
      </div>

      <div className="restaurant-menu">
        <button
          className={activeSection === "dashboard" ? "active" : ""}
          onClick={() => setActiveSection("dashboard")}
        >
          Dashboard
        </button>

        <button
          className={activeSection === "restaurants" ? "active" : ""}
          onClick={() => setActiveSection("restaurants")}
        >
          My Restaurant
        </button>

        <button
          className={activeSection === "categories" ? "active" : ""}
          onClick={() => setActiveSection("categories")}
        >
          Categories
        </button>

        <button
          className={activeSection === "menu_items" ? "active" : ""}
          onClick={() => setActiveSection("menu_items")}
        >
          Menu Items
        </button>

        <button
          className={activeSection === "orders" ? "active" : ""}
          onClick={() => setActiveSection("orders")}
        >
          Orders
        </button>

        <button className="restaurant-logout" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </aside>
  );
};

export default RestaurantSidebar;