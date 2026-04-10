import React from "react";

const OrdersList = ({
  orders = [],
  loadingOrders,
  orderError,
  filters,
  setFilters,
  restaurants = [],
  onApplyFilters,
  onResetFilters,
}) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <>
      <div className="admin-breadcrumb">
        <span>Home</span> / <span>Admin</span> / <span>Orders</span>
      </div>

      <div className="admin-table-box full-width">
        <div className="admin-section-header">
          <h2>Orders</h2>
        </div>

        <div className="admin-filter-bar">
          <div className="admin-filter-group">
            <label>Restaurant</label>
            <select
              name="restaurant"
              value={filters.restaurant}
              onChange={handleChange}
            >
              <option value="">All Restaurants</option>
              {restaurants.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-filter-group">
            <label>Status</label>
            <select
              name="status"
              value={filters.status}
              onChange={handleChange}
            >
              <option value="">All Status</option>
              <option value="placed">Placed</option>
              <option value="confirmed">Confirmed</option>
              <option value="preparing">Preparing</option>
              <option value="ready">Ready</option>
              <option value="out_for_delivery">Out for Delivery</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="admin-filter-group">
            <label>From</label>
            <input
              type="date"
              name="from_date"
              value={filters.from_date}
              onChange={handleChange}
            />
          </div>

          <div className="admin-filter-group">
            <label>To</label>
            <input
              type="date"
              name="to_date"
              value={filters.to_date}
              onChange={handleChange}
            />
          </div>

          <div className="admin-filter-actions">
            <button className="admin-apply-btn" onClick={onApplyFilters}>
              Apply
            </button>
            <button className="admin-reset-btn" onClick={onResetFilters}>
              Reset
            </button>
          </div>
        </div>

        {loadingOrders ? (
          <p>Loading orders...</p>
        ) : orderError ? (
          <p>{orderError}</p>
        ) : orders.length === 0 ? (
          <p>No orders found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Restaurant</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((item) => {
                const paymentStatus = String(
                  item.payment_status || "pending"
                ).toLowerCase();

                const orderStatus = String(item.status || "").toLowerCase();

                return (
                  <tr key={item.id}>
                    <td>{item.order_number}</td>

                    <td>
                      {item.customer_name ||
                        item.user_name ||
                        item.customer ||
                        item.user?.name ||
                        "-"}
                    </td>

                    <td>
                      {item.restaurant_name ||
                        item.restaurant?.name ||
                        item.restaurant ||
                        "-"}
                    </td>

                    <td>
                      ₹{" "}
                      {Number(
                        item.total_amount ||
                        item.final_amount ||
                        item.final_total ||
                        item.total_price ||
                        item.amount ||
                        0
                      ).toLocaleString()}
                    </td>

                    <td>
                      <span className={`status-badge ${paymentStatus}`}>
                        {item.payment_status || "Pending"}
                      </span>
                    </td>

                    <td>
                      <span className={`status-badge ${orderStatus}`}>
                        {item.status || "-"}
                      </span>
                    </td>

                    <td>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString()
                        : "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
};

export default OrdersList;