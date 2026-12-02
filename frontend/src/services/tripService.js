import api from "./api";

export async function getAllTrips() {
  const { data } = await api.get("/trips");
  return Array.isArray(data) ? data : data.trips || [];
}

export async function getTripById(id) {
  const { data } = await api.get(`/trips/${id}`);
  return data.trip || data;
}

export async function createTrip(payload) {
  const { data } = await api.post("/trips", payload);
  return data.trip || data;
}

export async function sendJoinRequest(tripId, note = "") {
  const { data } = await api.post(`/trips/${tripId}/join`, { note });
  return data;
}

export async function getTripRequests(tripId) {
  const { data } = await api.get(`/trips/${tripId}/requests`);
  return Array.isArray(data) ? data : data.requests || [];
}

export async function getMyRequests() {
  const { data } = await api.get("/requests/me");
  return Array.isArray(data) ? data : data.requests || [];
}

export async function respondToRequest(requestId, action) {
  const { data } = await api.patch(`/requests/${requestId}`, { action });
  return data;
}