import api from "./axios";

export const getPendingPartnerRequests = async () => {
  const response = await api.get("restaurant/partner/request/pending/");
  return response.data;
};

export const getPartnerRequests = async () => {
  const response = await api.get("restaurant/partner/requests/");
  return response.data;
};

export const approvePartnerRequest = async (id, payload) => {
  const response = await api.patch(`restaurant/partner/request/${id}/approve/`, payload);
  return response.data;
};

export const rejectPartnerRequest = async (id) => {
  const response = await api.patch(`restaurant/partner/request/${id}/reject/`);
  return response.data;
};

export const getAdminRestaurants = async () => {
  const response = await api.get("restaurant/admin/restaurants/");
  return response.data;
};

export const toggleRestaurantStatus = async (id) => {
  const response = await api.patch(`restaurant/admin/restaurants/${id}/toggle-status/`);
  return response.data;
};

export const getAdminOrders = async (params = {}) => {
  const response = await api.get("order/admin/orders/", { params });
  return response.data;
};