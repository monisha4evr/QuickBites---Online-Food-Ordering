import api from "./axios";

export const getCustomerRestaurants = async () => {
  const response = await api.get("restaurant/customer/restaurants/");
  return response.data;
};

export const getCustomerRestaurantDetails = async (id) => {
  const response = await api.get(`restaurant/customer/restaurants/${id}/`);
  return response.data;
};

export const getCustomerMenuItems = async (restaurantId) => {
  const response = await api.get("restaurant/customer/menu-items/", {
    params: { restaurant_id: restaurantId },
  });
  return response.data;
};

export const getCustomerMenuItemDetails = async (id) => {
  const response = await api.get(`restaurant/customer/menu-items/${id}/`);
  return response.data;
};

/* PROFILE APIs */
export const getCustomerProfile = async () => {
  const response = await api.get("user/profile/");
  return response.data;
};

export const updateCustomerProfile = async (payload) => {
  const response = await api.patch("user/profile/update/", payload);
  return response.data;
};

/* ADDRESS APIs */
export const getAddresses = async () => {
  const response = await api.get("user/addresses/");
  return response.data;
};

export const getDefaultAddress = async () => {
  const response = await api.get("user/addresses/default/");
  return response.data;
};

export const addAddress = async (payload) => {
  const response = await api.post("user/addresses/add/", payload);
  return response.data;
};

export const updateAddress = async (id, payload) => {
  const response = await api.patch(`user/addresses/update/${id}/`, payload);
  return response.data;
};

export const setDefaultAddress = async (id) => {
  const response = await api.patch(`user/addresses/set-default/${id}/`);
  return response.data;
};

export const deleteAddress = async (id) => {
  const response = await api.delete(`user/addresses/delete/${id}/`);
  return response.data;
};