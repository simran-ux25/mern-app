import API from "./apiClient";

export const loginUser = async (email, password, accountId) => {
  const response = await API.post("/login", { email, password, accountId });
  return response.data;
};
