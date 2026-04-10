import React from "react";
import noImage from "../../../../assets/images/no-image.jpg";

const MyRestaurantList = ({ restaurants = [], onEditRestaurant }) => {
  return (
    <>
      <div className="restaurant-breadcrumb">
        <span>Home</span> / <span>Restaurant</span> / <span>My Restaurant</span>
      </div>

      <div className="restaurant-table-box">
        <div className="restaurant-section-header">
          <h2>My Restaurant</h2>
        </div>

        <table>
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>City</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {restaurants.length > 0 ? (
              restaurants.map((item) => (
                <tr key={item.id}>
                  <td>
                    <img
                      src={item.image || noImage}
                      alt={item.name}
                      className="restaurant-table-image"
                      onError={(e) => {
                        e.target.src = noImage;
                      }}
                    />
                  </td>
                  <td>{item.name || "-"}</td>
                  <td>{item.city || "-"}</td>
                  <td>{item.email || "-"}</td>
                  <td>
                    <button
                      className="restaurant-edit-btn"
                      onClick={() => onEditRestaurant(item)}
                    >
                      Edit
                    </button>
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
    </>
  );
};

export default MyRestaurantList;