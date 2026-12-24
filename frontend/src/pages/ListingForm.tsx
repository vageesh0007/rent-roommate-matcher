import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import {
  createListing,
  getListings,
  getMe,
  updateListing,
  type ListingInput
} from "../lib/api"

export default function ListingForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const token = localStorage.getItem("token") || ""

  const [form, setForm] = useState<ListingInput>({
    title: "",
    rent: 0,
    area: "",
    address: "",
    amenities: [],
    photoUrl: null
  })

  const [amenities, setAmenities] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!id || !token) return

    async function loadListing() {
      try {
        const user = await getMe(token)
        const listings = await getListings(token)
        const listing = listings.find(item => item.id === id)

        if (!listing || listing.ownerId !== user.id) {
          setError("Listing not found or unauthorized.")
          return
        }

        setForm({
          title: listing.title,
          rent: listing.rent,
          area: listing.area,
          address: listing.address,
          amenities: listing.amenities,
          photoUrl: listing.photoUrl
        })

        setAmenities(listing.amenities.join(", "))
      } catch {
        setError("Unable to load listing.")
      }
    }

    loadListing()
  }, [id, token])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")

    if (!token) {
      setError("Please login first.")
      return
    }

    if (form.title.trim().length < 3 || form.title.length > 100) {
      setError("Title must be between 3 and 100 characters.")
      return
    }

    if (!Number.isInteger(form.rent) || form.rent <= 0) {
      setError("Rent must be greater than zero.")
      return
    }

    if (form.area.trim().length < 2 || form.area.length > 100) {
      setError("Enter a valid area.")
      return
    }

    if (form.address.trim().length < 5 || form.address.length > 200) {
      setError("Enter a valid address.")
      return
    }

    const payload: ListingInput = {
      ...form,
      title: form.title.trim(),
      area: form.area.trim(),
      address: form.address.trim(),
      amenities: amenities.split(",").map(x => x.trim()).filter(Boolean),
      photoUrl: form.photoUrl?.trim() || null
    }

    if (payload.photoUrl && !/^https?:\/\/.+/i.test(payload.photoUrl)) {
      setError("Enter a valid photo URL.")
      return
    }

    try {
      setLoading(true)

      if (id) {
        await updateListing(token, id, payload)
      } else {
        await createListing(token, payload)
      }

      navigate("/listings")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-2">
        {id ? "Edit Room" : "Add New Room"}
      </h1>

      <p className="text-gray-500 mb-6">
        Enter your room details below.
      </p>

      {error && (
        <p className="bg-red-100 text-red-700 p-3 rounded mb-4">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 border p-6 rounded-xl">
        <div>
          <label className="block mb-2 font-medium">Room Title *</label>
          <input
            required
            minLength={3}
            maxLength={100}
            value={form.title}
            onChange={e => setForm({...form, title: e.target.value})}
            className="w-full border p-3 rounded-lg"
            placeholder="Single Room Near College"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">Monthly Rent (₹) *</label>
          <input
            required
            type="number"
            min="1"
            step="1"
            value={form.rent || ""}
            onChange={e => setForm({...form, rent: Number(e.target.value)})}
            className="w-full border p-3 rounded-lg"
            placeholder="7000"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">Area *</label>
          <input
            required
            value={form.area}
            onChange={e => setForm({...form, area: e.target.value})}
            className="w-full border p-3 rounded-lg"
            placeholder="Gomti Nagar"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">Full Address *</label>
          <textarea
            required
            value={form.address}
            onChange={e => setForm({...form, address: e.target.value})}
            className="w-full border p-3 rounded-lg"
            placeholder="Enter complete address"
            rows={3}
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">Amenities</label>
          <input
            value={amenities}
            onChange={e => setAmenities(e.target.value)}
            className="w-full border p-3 rounded-lg"
            placeholder="WiFi, AC, Parking"
          />
          <p className="text-sm text-gray-500 mt-1">
            Separate amenities with commas.
          </p>
        </div>

        <div>
          <label className="block mb-2 font-medium">Room Photo URL</label>
          <input
            type="url"
            value={form.photoUrl || ""}
            onChange={e => setForm({...form, photoUrl: e.target.value || null})}
            className="w-full border p-3 rounded-lg"
            placeholder="https://example.com/room.jpg"
          />
        </div>

        <div className="flex gap-3">
          <button
            disabled={loading}
            type="submit"
            className="bg-blue-600 text-white px-5 py-3 rounded-lg disabled:opacity-50"
          >
            {loading ? "Saving..." : id ? "Update Room" : "Add Room"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/listings")}
            className="border px-5 py-3 rounded-lg"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
