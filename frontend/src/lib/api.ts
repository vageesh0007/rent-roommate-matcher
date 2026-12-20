export type User = { id: string; name: string; email: string }
export type AuthResponse = { token: string; user: User }

const USE_MOCK = false
const BASE = "http://localhost:5001/api/auth"

export async function signup(name: string, email: string, password: string): Promise<AuthResponse> {
  if (USE_MOCK) {
    return { token: "mock-token", user: { id: "1", name, email } }
  }
  const res = await fetch(`${BASE}/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? data.message ?? "Kuch galat ho gaya")
  return data
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  if (USE_MOCK) {
    return { token: "mock-token", user: { id: "1", name: "Riya", email } }
  }
  const res = await fetch(`${BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? data.message ?? "Kuch galat ho gaya")
  return data
}

export async function getMe(token: string): Promise<User> {
  if (USE_MOCK) {
    return { id: "1", name: "Riya", email: "riya@mail.com" }
  }
  const res = await fetch(`${BASE}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? data.message ?? "Kuch galat ho gaya")
  return data.user
}