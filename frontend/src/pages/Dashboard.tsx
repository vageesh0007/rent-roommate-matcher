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

  const logout = () => {
    localStorage.removeItem("token")
    navigate("/login")
  }

  if (!user) return <p className="p-8">Loading...</p>

  return (
    <div className="max-w-2xl mx-auto p-8 space-y-4">
      <h1 className="text-3xl font-bold">Welcome, {user.name}</h1>
      <p className="text-slate-600">Email: {user.email}</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/profile" className="bg-slate-800 text-white px-4 py-2 rounded">
          My Profile
        </Link>
        <Link to="/matches" className="bg-slate-800 text-white px-4 py-2 rounded">
          Find Roommates
        </Link>
        <button onClick={logout} className="bg-slate-200 px-4 py-2 rounded">
          Logout
        </button>
      </div>
    </div>
  )
}