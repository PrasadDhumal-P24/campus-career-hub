import { request } from "./http";

export const savedService = {
  async ids() {
    const data = await request("/api/saved/ids");
    return data.ids;
  },
  async list() {
    const data = await request("/api/saved");
    return data.opportunities;
  },
  add: (id) => request(`/api/saved/${id}`, { method: "POST" }),
  remove: (id) => request(`/api/saved/${id}`, { method: "DELETE" })
};
