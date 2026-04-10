import api from "./axios";

//http://127.0.0.1:8000/api/v1/restaurant/partner/request/
export const createPartnerRequest = (data) => {
  return api.post("restaurant/partner/request/", data);
};