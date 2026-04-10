import api from "./axios";

export const getCartDetails = async () => {
  const response = await api.get("cart/");
  return response.data;
};

export const addToCart = async (payload) => {
  const response = await api.post("cart/items/add/", payload);
  return response.data;
};

export const updateCartItem = async (id, payload) => {
  const response = await api.patch(`cart/items/${id}/update/`, payload);
  return response.data;
};

export const deleteCartItem = async (id) => {
  const response = await api.delete(`cart/items/${id}/delete/`);
  return response.data;
};

export const clearCart = async () => {
  const response = await api.delete("cart/clear/");
  return response.data;
};

export const applyCoupon = async (payload) => {
  const response = await api.post("cart/coupon/apply/", payload);
  return response.data;
};

export const getCartCount = async () => {
  const response = await api.get("cart/");
  return response.data?.items?.length || 0;
};