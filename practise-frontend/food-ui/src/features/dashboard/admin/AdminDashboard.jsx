import React, { useEffect, useState } from "react";
import "./AdminDashboard.css";

import AdminSidebar from "./components/AdminSidebar";
import AdminHeader from "./components/AdminHeader";
import DashboardOverview from "./components/DashboardOverview";
import PartnerRequests from "./components/PartnerRequests";
import RestaurantsList from "./components/RestaurantsList";
import OrdersList from "./components/OrdersList";
import ApprovePartnerModal from "./components/ApprovePartnerModal";

import {
  getPendingPartnerRequests,
  approvePartnerRequest,
  rejectPartnerRequest,
  getAdminRestaurants,
  toggleRestaurantStatus,
  getAdminOrders,
} from "../../../api/adminApi";

const getTodayDate = () => {
  const today = new Date();
  return today.toISOString().split("T")[0];
};

const AdminDashboard = () => {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [showModal, setShowModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  const [partnerRequests, setPartnerRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [restaurants, setRestaurants] = useState([]);
  const [loadingRestaurants, setLoadingRestaurants] = useState(false);
  const [restaurantError, setRestaurantError] = useState("");

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [orderError, setOrderError] = useState("");

  const [orderFilters, setOrderFilters] = useState({
    restaurant: "",
    status: "",
    from_date: getTodayDate(),
    to_date: getTodayDate(),
  });

  const [formData, setFormData] = useState({
    description: "",
    address: "",
    pincode: "",
    is_veg_only: false,
  });

  const todayDate = new Date().toISOString().split("T")[0];

const todayOrdersCount = orders.filter((order) => {
  if (!order.created_at) return false;
  return order.created_at.split("T")[0] === todayDate;
}).length;

const deliveredOrdersCount = orders.filter(
  (order) => String(order.status || "").toLowerCase() === "delivered"
).length;

const cancelledOrdersCount = orders.filter(
  (order) => String(order.status || "").toLowerCase() === "cancelled"
).length;

const confirmedOrdersCount = orders.filter(
  (order) => String(order.status || "").toLowerCase() === "confirmed"
).length;

const placedOrdersCount = orders.filter(
  (order) => String(order.status || "").toLowerCase() === "placed"
).length;

const summary = {
  total_restaurants: restaurants.length,
  pending_partner_requests: partnerRequests.length,
  total_orders: orders.length,
  today_orders: todayOrdersCount,
  delivered_orders: deliveredOrdersCount,
  cancelled_orders: cancelledOrdersCount,
  confirmed_orders: confirmedOrdersCount,
  placed_orders: placedOrdersCount,
};

  const fetchRestaurants = async () => {
    try {
      setLoadingRestaurants(true);
      setRestaurantError("");

      const data = await getAdminRestaurants();
      setRestaurants(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch restaurants:", error);
      setRestaurantError("Failed to load restaurants");
      setRestaurants([]);
    } finally {
      setLoadingRestaurants(false);
    }
  };

  const fetchPendingRequests = async () => {
    try {
      setLoadingRequests(true);
      const data = await getPendingPartnerRequests();
      setPartnerRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch partner requests:", error);
      alert("Failed to load partner requests");
      setPartnerRequests([]);
    } finally {
      setLoadingRequests(false);
    }
  };

  const fetchOrders = async (customFilters = orderFilters) => {
    try {
      setLoadingOrders(true);
      setOrderError("");

      const params = {};

      if (customFilters.restaurant) {
        params.restaurant = customFilters.restaurant;
      }

      if (customFilters.status) {
        params.status = customFilters.status;
      }

      if (customFilters.from_date) {
        params.from_date = customFilters.from_date;
      }

      if (customFilters.to_date) {
        params.to_date = customFilters.to_date;
      }

      const data = await getAdminOrders(params);
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      setOrderError("Failed to load orders");
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    const loadInitialData = async () => {
      await Promise.all([
        fetchPendingRequests(),
        fetchRestaurants(),
        fetchOrders({
          restaurant: "",
          status: "",
          from_date: getTodayDate(),
          to_date: getTodayDate(),
        }),
      ]);
    };

    loadInitialData();
  }, []);

  const handleSectionChange = async (section) => {
    setActiveSection(section);

    if (section === "restaurants") {
      await fetchRestaurants();
    }

    if (section === "partner_requests") {
      await fetchPendingRequests();
    }

    if (section === "orders") {
      await fetchOrders();
    }
  };

  const resetModal = () => {
    setShowModal(false);
    setSelectedRequest(null);
    setFormData({
      description: "",
      address: "",
      pincode: "",
      is_veg_only: false,
    });
  };

  const handleApproveClick = (item) => {
    setSelectedRequest(item);
    setShowModal(true);
  };

  const handleApproveSubmit = async () => {
    if (!formData.description || !formData.address || !formData.pincode) {
      alert("Please fill all fields");
      return;
    }

    try {
      setActionLoading(true);

      await approvePartnerRequest(selectedRequest.id, formData);

      alert("Partner approved");
      resetModal();
      fetchPendingRequests();
      fetchRestaurants();
    } catch (error) {
      console.error(error);
      alert("Approval failed");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm("Reject this request?")) return;

    try {
      setActionLoading(true);
      await rejectPartnerRequest(id);
      fetchPendingRequests();
    } catch (error) {
      console.error(error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleRestaurantStatus = async (id) => {
    if (!window.confirm("Change restaurant status?")) return;

    try {
      setActionLoading(true);

      await toggleRestaurantStatus(id);

      alert("Restaurant status updated");
      fetchRestaurants();
    } catch (error) {
      console.error(error);
      alert(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          "Failed to update status"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleApplyOrderFilters = async () => {
    await fetchOrders(orderFilters);
  };

  const handleResetOrderFilters = async () => {
    const today = getTodayDate();

    const resetFilters = {
      restaurant: "",
      status: "",
      from_date: today,
      to_date: today,
    };

    setOrderFilters(resetFilters);
    await fetchOrders(resetFilters);
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const getPageTitle = () => {
    switch (activeSection) {
      case "dashboard":
        return "Admin Dashboard";
      case "partner_requests":
        return "Partner Requests";
      case "restaurants":
        return "Restaurants";
      case "orders":
        return "Orders";
      default:
        return "Admin Dashboard";
    }
  };

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <DashboardOverview
            summary={summary}
            recentRequests={partnerRequests.slice(0, 5)}
            recentRestaurants={restaurants.slice(0, 5)}
            onViewAllRequests={() => handleSectionChange("partner_requests")}
            onViewAllRestaurants={() => handleSectionChange("restaurants")}
            onApprove={handleApproveClick}
            onReject={handleReject}
            loadingRequests={loadingRequests}
          />
        );

      case "partner_requests":
        return (
          <PartnerRequests
            requests={partnerRequests}
            onApprove={handleApproveClick}
            onReject={handleReject}
            loadingRequests={loadingRequests}
          />
        );

      case "restaurants":
        return (
          <>
            {loadingRestaurants && <p>Loading restaurants...</p>}
            {restaurantError && <p>{restaurantError}</p>}
            {!loadingRestaurants && !restaurantError && (
              <RestaurantsList
                restaurants={restaurants}
                onToggleStatus={handleToggleRestaurantStatus}
                actionLoading={actionLoading}
              />
            )}
          </>
        );

      case "orders":
        return (
          <OrdersList
            orders={orders}
            loadingOrders={loadingOrders}
            orderError={orderError}
            filters={orderFilters}
            setFilters={setOrderFilters}
            restaurants={restaurants}
            onApplyFilters={handleApplyOrderFilters}
            onResetFilters={handleResetOrderFilters}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="admin-dashboard">
      <AdminSidebar
        activeSection={activeSection}
        setActiveSection={handleSectionChange}
        handleLogout={handleLogout}
      />

      <main className="admin-main">
        <ApprovePartnerModal
          showModal={showModal}
          selectedRequest={selectedRequest}
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleApproveSubmit}
          onClose={resetModal}
          actionLoading={actionLoading}
        />

        <AdminHeader title={getPageTitle()} />
        {renderContent()}
      </main>
    </div>
  );
};

export default AdminDashboard;