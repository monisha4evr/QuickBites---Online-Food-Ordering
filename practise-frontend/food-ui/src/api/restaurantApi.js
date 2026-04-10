import api from "./axios";

export const getMyRestaurants = async () => {
  const response = await api.get("restaurant/list/");
  return response.data;
};

export const updateRestaurant = async (id, payload) => {
  const response = await api.patch(`restaurant/update/${id}/`, payload, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const getCategories = async () => {
  const response = await api.get("restaurant/category/list/");
  return response.data;
};

export const addCategory = async (formData) => {
  const response = await api.post("restaurant/category/add/", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const updateCategory = async (id, formData) => {
  const response = await api.patch(`restaurant/category/update/${id}/`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const deleteCategory = async (id) => {
  const response = await api.delete(`restaurant/category/delete/${id}/`);
  return response.data;
};

// menu Item 
export const getMenuItems = async () => {
  const response = await api.get("restaurant/category/menu/item/list/");
  return response.data;
};

export const addMenuItem = async (formData) => {
  const response = await api.post("restaurant/category/menu/item/add/", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const updateMenuItem = async (id, formData) => {
  const response = await api.patch(
    `restaurant/category/menu/item/update/${id}/`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return response.data;
};

export const deleteMenuItem = async (id) => {
  const response = await api.delete(`restaurant/category/menu/item/delete/${id}/`);
  return response.data;
};


// src/dashboard/restaurant/components/OrdersList.jsx
export const getRestaurantOrders = async () => {
  const response = await api.get("order/restaurant/orders/");
  return response.data;
};

export const getRestaurantOrderDetail = async (id) => {
  const response = await api.get(`order/restaurant/orders/${id}/`);
  return response.data;
};

export const updateRestaurantOrderStatus = async (id, payload) => {
  const response = await api.patch(`order/restaurant/orders/${id}/status/`, payload);
  return response.data;
};

