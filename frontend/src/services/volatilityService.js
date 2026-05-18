import api from "./api";

export const getIVSurface = async (symbol) => {
  const response = await api.get(`/iv-surface/${symbol}/`);
  return response.data;
};
