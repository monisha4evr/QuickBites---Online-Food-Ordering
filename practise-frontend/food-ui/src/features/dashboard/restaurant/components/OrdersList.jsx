// src/dashboard/restaurant/components/OrdersList.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  getRestaurantOrders,
  updateRestaurantOrderStatus,
} from "../../../../api/restaurantApi";

import "./order-list.css";

const ORDER_STATUS_OPTIONS = [
  "placed",
  "confirmed",
  "preparing",
  "ready",
  "partner_assigned",
  "picked_up",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const STATUS_TRANSITIONS = {
  placed: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["partner_assigned", "picked_up", "out_for_delivery", "cancelled"],
  partner_assigned: ["picked_up", "cancelled"],
  picked_up: ["out_for_delivery"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: [],
};

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatStatusLabel = (status) => {
  switch (status) {
    case "placed":
      return "Order Placed";
    case "confirmed":
      return "Restaurant Confirmed";
    case "preparing":
      return "Preparing";
    case "ready":
      return "Order Ready";
    case "partner_assigned":
      return "Partner Assigned";
    case "picked_up":
      return "Picked Up";
    case "out_for_delivery":
      return "Out for Delivery";
    case "delivered":
      return "Delivered";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
};

const OrdersList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const todayDate = getTodayDate();

  const [fromDate, setFromDate] = useState(todayDate);
  const [toDate, setToDate] = useState(todayDate);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getRestaurantOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch restaurant orders:", err);
      setError(err?.response?.data?.error || "Failed to load orders");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = (orderId, value) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, selectedStatus: value } : order
      )
    );
  };

  const handleUpdateStatus = async (order) => {
    const nextStatus = order.selectedStatus || order.status;

    if (nextStatus === order.status) {
      alert("Please select the next status");
      return;
    }

    try {
      setActionLoadingId(order.id);
      setError("");

      const response = await updateRestaurantOrderStatus(order.id, {
        status: nextStatus,
      });

      alert(response?.message || "Order status updated successfully");
      await fetchOrders();
    } catch (err) {
      console.error("Failed to update order status:", err);
      alert(err?.response?.data?.error || "Failed to update order status");
    } finally {
      setActionLoadingId(null);
    }
  };

  const getStatusClassName = (status) => {
    switch (status) {
      case "placed":
        return "status-badge placed-status";
      case "confirmed":
        return "status-badge confirmed-status";
      case "preparing":
        return "status-badge preparing-status";
      case "ready":
        return "status-badge ready-status";
      case "partner_assigned":
        return "status-badge partner-assigned-status";
      case "picked_up":
        return "status-badge picked-up-status";
      case "out_for_delivery":
        return "status-badge delivery-status";
      case "delivered":
        return "status-badge delivered-status";
      case "cancelled":
        return "status-badge cancelled-status";
      default:
        return "status-badge";
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const createdDate = order.created_at
        ? new Date(order.created_at).toISOString().split("T")[0]
        : "";

      const matchesFromDate = fromDate ? createdDate >= fromDate : true;
      const matchesToDate = toDate ? createdDate <= toDate : true;

      const matchesSearch = searchTerm.trim()
        ? order.customer_name
            ?.toLowerCase()
            .includes(searchTerm.trim().toLowerCase())
        : true;

      const matchesStatus =
        statusFilter === "all" ? true : order.status === statusFilter;

      return matchesFromDate && matchesToDate && matchesSearch && matchesStatus;
    });
  }, [orders, fromDate, toDate, searchTerm, statusFilter]);

  return (
   <div className="restaurant-orders-page">
    <>
      <div className="restaurant-breadcrumb">
        <span>Home</span> / <span>Restaurant</span> / <span>Orders</span>
      </div>

      <div className="restaurant-table-box">
        <div className="restaurant-section-header">
          <h2>Orders</h2>
          <button className="restaurant-view-btn" onClick={fetchOrders}>
            Refresh
          </button>
        </div>

        <div className="orders-filter-bar">
          <div className="filter-group">
            <label>From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Search Customer</label>
            <input
              type="text"
              placeholder="Search by customer name"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All</option>
              {ORDER_STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {formatStatusLabel(status)}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-actions">
            <button
              className="clear-filter-btn"
              onClick={() => {
                const today = getTodayDate();
                setFromDate(today);
                setToDate(today);
                setSearchTerm("");
                setStatusFilter("all");
              }}
            >
              Reset Filters
            </button>
          </div>
        </div>

        {loading ? (
          <p className="empty-text">Loading orders...</p>
        ) : error ? (
          <p className="empty-text">{error}</p>
        ) : filteredOrders.length === 0 ? (
          <p className="empty-text">No orders found</p>
        ) : (
          <div className="orders-list-wrapper">
            {filteredOrders.map((order) => {
              const nextStatuses = STATUS_TRANSITIONS[order.status] || [];
              const selectedStatus = order.selectedStatus || "";

              return (
                <div className="order-card" key={order.id}>
                  <div className="order-card-header">
                    <div>
                      <h3>Order #{order.order_number}</h3>
                      <p>
                        <strong>Customer:</strong> {order.customer_name || "-"}
                      </p>
                      <p>
                        <strong>Address:</strong> {order.address || "-"}
                      </p>
                      <p>
                        <strong>Payment:</strong> {order.payment_method || "-"} /{" "}
                        {order.payment_status || "-"}
                      </p>
                      <p>
                        <strong>Created At:</strong>{" "}
                        {order.created_at
                          ? new Date(order.created_at).toLocaleString()
                          : "-"}
                      </p>
                    </div>

                    <div className="order-status-block">
                      <span className={getStatusClassName(order.status)}>
                        {formatStatusLabel(order.status)}
                      </span>
                    </div>
                  </div>

                  <div className="order-card-body">
                    <div className="order-items-box">
                      <h4>Items</h4>

                      {order.items && order.items.length > 0 ? (
                        <table>
                          <thead>
                            <tr>
                              <th>Item</th>
                              <th>Qty</th>
                              <th>Price</th>
                              <th>Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {order.items.map((item) => (
                              <tr key={item.id}>
                                <td>{item.menu_item_name}</td>
                                <td>{item.quantity}</td>
                                <td>₹{item.price}</td>
                                <td>₹{item.total_price}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <p className="empty-text">No items found</p>
                      )}
                    </div>

                    <div className="order-summary-box">
                      <h4>Summary</h4>
                      <p>
                        <strong>Total Price:</strong> ₹{order.total_price}
                      </p>
                      <p>
                        <strong>Discount:</strong> ₹{order.discount_amount}
                      </p>
                      <p>
                        <strong>Delivery Fee:</strong> ₹{order.delivery_fee}
                      </p>
                      <p>
                        <strong>Final Amount:</strong> ₹{order.final_amount}
                      </p>
                      <p>
                        <strong>Coupon:</strong> {order.coupon_code || "-"}
                      </p>
                      <p>
                        <strong>Notes:</strong> {order.notes || "-"}
                      </p>

                      <div className="order-status-update-box">
                        {nextStatuses.length > 0 ? (
                          <>
                            <select
                              value={selectedStatus}
                              onChange={(e) =>
                                handleStatusChange(order.id, e.target.value)
                              }
                              disabled={actionLoadingId === order.id}
                            >
                              <option value="">Select next status</option>
                              {nextStatuses.map((status) => (
                                <option key={status} value={status}>
                                  {formatStatusLabel(status)}
                                </option>
                              ))}
                            </select>

                            <button
                              className="restaurant-view-btn"
                              onClick={() => handleUpdateStatus(order)}
                              disabled={
                                actionLoadingId === order.id || !selectedStatus
                              }
                            >
                              {actionLoadingId === order.id
                                ? "Updating..."
                                : "Update Status"}
                            </button>
                          </>
                        ) : (
                          <p className="empty-text">
                            No further status update available
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
   </div> 
  );
};

export default OrdersList;