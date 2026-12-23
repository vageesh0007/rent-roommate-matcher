export type User = { id: string; name: string; email: string }
export type AuthResponse = { token: string; user: User }

export type Profile = {
  userId?: string
  budgetMin: number
  budgetMax: number
  area: string
  sleepType: "early" | "night"
  cleanliness: number
  food: "veg" | "nonveg"
  smoking: boolean
  drinking: boolean
  guestPolicy: "rare" | "sometimes" | "often"
}

export type Match = {
  user: { id: string; name: string }
  score: number
  profile: Omit<Profile, "userId">
}

const API = "http://localhost:5001/api"

async function request(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API}${path}`, options)
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? data.message ?? "Something went wrong")
  return data
}

function authHeader(token: string) {
  return { Authorization: `Bearer ${token}` }
}

export async function signup(name: string, email: string, password: string): Promise<AuthResponse> {
  return request("/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  })
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  return request("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
}

export async function getMe(token: string): Promise<User> {
  const data = await request("/auth/me", { headers: authHeader(token) })
  return data.user
}

export async function getProfile(token: string): Promise<Profile | null> {
  const data = await request("/profile", { headers: authHeader(token) })
  return data.profile
}

export async function saveProfile(token: string, profile: Profile): Promise<Profile> {
  const data = await request("/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeader(token) },
    body: JSON.stringify(profile),
  })
  return data.profile
}

export async function getMatches(token: string): Promise<Match[]> {
  const data = await request("/matches", { headers: authHeader(token) })
  return data.matches
}