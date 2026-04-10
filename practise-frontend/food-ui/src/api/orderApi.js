import api from "./axios";

export const createOrderFromCart = async (payload) => {
  const response = await api.post("order/create/", payload);
  return response.data;
};


export const getMyOrders = async () => {
  const response = await api.get("order/my-orders/");
  return response.data;
};

export const getOrderDetails = async (id) => {
  const response = await api.get(`order/${id}/`);
  return response.data;
};