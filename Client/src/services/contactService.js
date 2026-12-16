import { request } from "./http";

export async function sendContactMessage(payload) {
  const data = await request("/api/contact", { method: "POST", body: payload });
  return data.message;
}
