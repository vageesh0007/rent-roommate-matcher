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

const USE_MOCK = false
const USE_MOCK_MATCHES = true // backend /api/matches merge hone par false karo

const BASE = "http://localhost:5001/api/auth"
const PROFILE_BASE = "http://localhost:5001/api/profile"
const MATCHES_BASE = "http://localhost:5001/api/matches"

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

export async function getMatches(token: string): Promise<Match[]> {
  if (USE_MOCK_MATCHES) {
    return [
      {
        user: { id: "2", name: "Aman" },
        score: 85,
        profile: {
          budgetMin: 5000, budgetMax: 12000, area: "Gomti Nagar",
          sleepType: "early", cleanliness: 4, food: "veg",
          smoking: false, drinking: false, guestPolicy: "sometimes",
        },
      },
      {
        user: { id: "3", name: "Sneha" },
        score: 58,
        profile: {
          budgetMin: 7000, budgetMax: 15000, area: "Aliganj",
          sleepType: "night", cleanliness: 3, food: "nonveg",
          smoking: false, drinking: true, guestPolicy: "often",
        },
      },
      {
        user: { id: "4", name: "Rohit" },
        score: 30,
        profile: {
          budgetMin: 4000, budgetMax: 8000, area: "Indira Nagar",
          sleepType: "night", cleanliness: 2, food: "nonveg",
          smoking: true, drinking: true, guestPolicy: "rare",
        },
      },
    ]
  }
  const res = await fetch(MATCHES_BASE, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(errorMessage(data))
  return data.matches
}