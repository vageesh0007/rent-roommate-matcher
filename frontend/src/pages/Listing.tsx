
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  getListings,
  deleteListing,
  type Listing
} from "../lib/api"

export default function Listings() {
  const [listings, setListings] = useState<Listing[]>([])
  const [area, setArea] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const token = localStorage.getItem("token") || ""

  const currentUserId = localStorage.getItem("userId") || ""

  async function loadListings() {
    try {
      setLoading(true)
      setError("")
      const data = await getListings(token, area)
      setListings(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load listings")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadListings()
  }, [area])

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this room?"
    )

    if (!confirmed) return

    try {
      await deleteListing(token, id)
      await loadListings()
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed")
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Available Rooms</h1>
          <p className="text-gray-500 mt-2">
            Find a room that matches your needs.
          </p>
        </div>

        <Link
          to="/listings/new"
          className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
        >
          + Add Room
        </Link>
      </div>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search by area..."
          value={area}
          onChange={(e) => setArea(e.target.value)}
          className="w-full md:w-96 border rounded-lg p-3"
        />
      </div>

      {loading && <p>Loading rooms...</p>}

      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && listings.length === 0 && (
        <p className="text-gray-500">No rooms found.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {listings.map((listing) => {
          const isOwner = listing.ownerId === currentUserId

          return (
            <div
              key={listing.id}
              className="border rounded-xl overflow-hidden shadow-sm"
            >
              {listing.photoUrl ? (
                <img
                  src={listing.photoUrl}
                  alt={listing.title}
                  className="w-full h-48 object-cover"
                />
              ) : (
                <div className="h-48 bg-gray-100 flex items-center justify-center text-gray-400">
                  No Room Photo
                </div>
              )}

              <div className="p-5">
                <h2 className="text-xl font-semibold">
                  {listing.title}
                </h2>

                <p className="text-blue-600 font-bold text-lg mt-2">
                  ₹{listing.rent}/month
                </p>

                <p className="text-gray-600 mt-2">
                  📍 {listing.area}
                </p>

                <p className="text-gray-500 text-sm mt-1">
                  {listing.address}
                </p>

                <p className="text-sm mt-3">
                  Owner: {listing.owner.name}
                </p>

                <div className="flex flex-wrap gap-2 mt-4">
                  {listing.amenities.map((item) => (
                    <span
                      key={item}
                      className="bg-gray-100 px-3 py-1 rounded-full text-sm"
                    >
                      {item}
                    </span>
                  ))}
                </div>

                {isOwner && (
                  <div className="flex gap-3 mt-5">
                    <Link
                      to={`/listings/edit/${listing.id}`}
                      className="flex-1 text-center bg-blue-600 text-white py-2 rounded-lg"
                    >
                      Edit
                    </Link>

                    <button
                      onClick={() => handleDelete(listing.id)}
                      className="flex-1 bg-red-600 text-white py-2 rounded-lg"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
