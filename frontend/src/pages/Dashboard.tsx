import { useNavigate, Link } from "react-router-dom"
import { useEffect, useState } from "react"
import { getMe, type User } from "../lib/api"

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const token = localStorage.getItem("token")

    if (!token) {
      navigate("/login")
      return
    }

    getMe(token)
      .then(setUser)
      .catch(() => {
        localStorage.removeItem("token")
        navigate("/login")
      })
  }, [navigate])

  function logout() {
    localStorage.removeItem("token")
    navigate("/login")
  }

  if (!user) {
    return <p className="p-8">Loading...</p>
  }

  return (
    <div className="max-w-3xl mx-auto p-8 space-y-6">

      <div>
        <h1 className="text-3xl font-bold">
          Welcome, {user.name}
        </h1>
        <p className="text-slate-600 mt-2">
          Email: {user.email}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        <Link
          to="/profile"
          className="bg-slate-800 text-white p-5 rounded-xl"
        >
          <h2 className="text-lg font-semibold">My Profile</h2>
          <p className="text-sm mt-2">Manage your profile</p>
        </Link>

        <Link
          to="/matches"
          className="bg-slate-800 text-white p-5 rounded-xl"
        >
          <h2 className="text-lg font-semibold">Find Roommates</h2>
          <p className="text-sm mt-2">Discover compatible roommates</p>
        </Link>

        <Link
          to="/listings"
          className="bg-blue-600 text-white p-5 rounded-xl"
        >
          <h2 className="text-lg font-semibold">Rooms</h2>
          <p className="text-sm mt-2">Browse available rooms</p>
        </Link>

        <Link
          to="/listings/new"
          className="bg-green-600 text-white p-5 rounded-xl"
        >
          <h2 className="text-lg font-semibold">+ Add Room</h2>
          <p className="text-sm mt-2">Publish your room listing</p>
        </Link>

      </div>

      <button
        onClick={logout}
        className="bg-slate-200 px-5 py-3 rounded-lg"
      >
        Logout
      </button>

    </div>
  )
}
