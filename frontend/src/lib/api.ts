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

const USE_MOCK = false
const BASE = "http://localhost:5001/api/auth"
const PROFILE_BASE = "http://localhost:5001/api/profile"

let mockProfile: Profile | null = null

function errorMessage(data: any): string {
  return data.error ?? data.message ?? "Something went wrong"
}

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
  if (!res.ok) throw new Error(errorMessage(data))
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
  if (!res.ok) throw new Error(errorMessage(data))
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
  if (!res.ok) throw new Error(errorMessage(data))
  return data.user
}

export async function getProfile(token: string): Promise<Profile | null> {
  if (USE_MOCK) {
    return mockProfile
  }
  const res = await fetch(PROFILE_BASE, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(errorMessage(data))
  return data.profile
}

export async function saveProfile(token: string, profile: Profile): Promise<Profile> {
  if (USE_MOCK) {
    mockProfile = profile
    return profile
  }
  const res = await fetch(PROFILE_BASE, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profile),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(errorMessage(data))
  return data.profile
}