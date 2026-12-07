import api from './axiosClient';

// CREATE
export const createBorrowRequest = async (data) => {
  const response = await api.post('/borrow-requests', data);
  return response.data;
};

// READ: All requests belonging to the signed-in user
export const getMyBorrowRequests = async () => {
  const response = await api.get('/borrow-requests/mine');
  return response.data;
};

// READ: One request
export const getBorrowRequestById = async (id) => {
  const response = await api.get(`/borrow-requests/${id}`);
  return response.data;
};

// UPDATE: Pending request dates
export const updateBorrowRequest = async (id, data) => {
  const response = await api.patch(`/borrow-requests/${id}`, data);
  return response.data;
};

// DELETE: Cancel pending request
export const cancelBorrowRequest = async (id) => {
  const response = await api.delete(`/borrow-requests/${id}`);
  return response.data;
};

// Retrieve tool information for the borrowing form
export const getToolById = async (toolId) => {
  const response = await api.get(`/tools/${toolId}`);
  return response.data;
};
