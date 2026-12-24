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
// ===============================
// DAY 5 – LISTINGS API
// ===============================

export type Listing = {
  id: string
  ownerId: string
  owner: {
    id: string
    name: string
  }
  title: string
  rent: number
  area: string
  address: string
  amenities: string[]
  photoUrl: string | null
  createdAt: string
  updatedAt: string
}

export type ListingInput = {
  title: string
  rent: number
  area: string
  address: string
  amenities: string[]
  photoUrl: string | null
}

// Mock mode: backend integration ke waqt false karna.
const USE_MOCK_LISTINGS = true

const MOCK_LISTINGS_KEY = "roommate_mock_listings"

const initialListings: Listing[] = [
  {
    id: "listing-1",
    ownerId: "user-2",
    owner: { id: "user-2", name: "Rahul" },
    title: "Single Room Near College",
    rent: 7000,
    area: "Gomti Nagar",
    address: "Vibhuti Khand, Lucknow",
    amenities: ["WiFi", "AC", "Parking"],
    photoUrl: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "listing-2",
    ownerId: "user-3",
    owner: { id: "user-3", name: "Aman" },
    title: "Furnished Room",
    rent: 8500,
    area: "Hazratganj",
    address: "Hazratganj, Lucknow",
    amenities: ["WiFi", "Furniture"],
    photoUrl: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

function getMockListings(): Listing[] {
  const saved = localStorage.getItem(MOCK_LISTINGS_KEY)

  if (!saved) {
    localStorage.setItem(
      MOCK_LISTINGS_KEY,
      JSON.stringify(initialListings)
    )
    return initialListings
  }

  return JSON.parse(saved) as Listing[]
}

function saveMockListings(listings: Listing[]) {
  localStorage.setItem(
    MOCK_LISTINGS_KEY,
    JSON.stringify(listings)
  )
}

// 1. Get all listings + optional area filter
export async function getListings(
  token: string,
  area = ""
): Promise<Listing[]> {
  if (USE_MOCK_LISTINGS) {
    const listings = getMockListings()

    return listings.filter(listing =>
      listing.area.toLowerCase().includes(area.toLowerCase())
    )
  }

  const query = area
    ? `?area=${encodeURIComponent(area)}`
    : ""

  const data = await request(`/listings${query}`, {
    headers: authHeader(token)
  })

  return data.listings
}

// 2. Get my listings
export async function getMyListings(
  token: string
): Promise<Listing[]> {
  if (USE_MOCK_LISTINGS) {
    const user = await getMe(token)

    return getMockListings().filter(
      listing => listing.ownerId === user.id
    )
  }

  const data = await request("/listings/mine", {
    headers: authHeader(token)
  })

  return data.listings
}

// 3. Create new listing
export async function createListing(
  token: string,
  input: ListingInput
): Promise<Listing> {
  if (USE_MOCK_LISTINGS) {
    const user = await getMe(token)
    const listings = getMockListings()

    const listing: Listing = {
      ...input,
      id: crypto.randomUUID(),
      ownerId: user.id,
      owner: { id: user.id, name: user.name },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    saveMockListings([listing, ...listings])
    return listing
  }

  const data = await request("/listings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeader(token)
    },
    body: JSON.stringify(input)
  })

  return data.listing
}

// 4. Update my listing
export async function updateListing(
  token: string,
  id: string,
  input: ListingInput
): Promise<Listing> {
  if (USE_MOCK_LISTINGS) {
    const user = await getMe(token)
    const listings = getMockListings()

    const index = listings.findIndex(
      listing => listing.id === id && listing.ownerId === user.id
    )

    if (index === -1) {
      throw new Error("Listing not found or you are not the owner")
    }

    const updated: Listing = {
      ...listings[index],
      ...input,
      updatedAt: new Date().toISOString()
    }

    listings[index] = updated
    saveMockListings(listings)

    return updated
  }

  const data = await request(`/listings/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...authHeader(token)
    },
    body: JSON.stringify(input)
  })

  return data.listing
}

// 5. Delete my listing
export async function deleteListing(
  token: string,
  id: string
): Promise<void> {
  if (USE_MOCK_LISTINGS) {
    const user = await getMe(token)
    const listings = getMockListings()

    const listing = listings.find(
      item => item.id === id && item.ownerId === user.id
    )

    if (!listing) {
      throw new Error("Listing not found or you are not the owner")
    }

    saveMockListings(
      listings.filter(item => item.id !== id)
    )

    return
  }

  await request(`/listings/${id}`, {
    method: "DELETE",
    headers: authHeader(token)
  })
}