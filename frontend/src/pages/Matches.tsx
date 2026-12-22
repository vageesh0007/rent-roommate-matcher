import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { getMatches, type Match } from "../lib/api"

function scoreColor(score: number) {
  if (score >= 70) return "bg-green-600"
  if (score >= 40) return "bg-yellow-500"
  return "bg-red-500"
}

export default function Matches() {
  const navigate = useNavigate()
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [areaFilter, setAreaFilter] = useState("")
  const [order, setOrder] = useState<"desc" | "asc">("desc")

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      navigate("/login")
      return
    }
    getMatches(token)
      .then(setMatches)
      .catch((e) => {
        const message = (e as Error).message
        if (message === "Login required" || message === "Invalid token") {
          localStorage.removeItem("token")
          navigate("/login")
          return
        }
        setError(message)
      })
      .finally(() => setLoading(false))
  }, [navigate])

  const visible = useMemo(() => {
    const q = areaFilter.trim().toLowerCase()
    const filtered = matches.filter((m) => q === "" || m.profile.area.toLowerCase().includes(q))
    return [...filtered].sort((a, b) => (order === "desc" ? b.score - a.score : a.score - b.score))
  }, [matches, areaFilter, order])

  if (loading) return <p className="p-8">Loading...</p>

  return (
    <div className="max-w-3xl mx-auto p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Find Roommates</h1>
        <Link to="/dashboard" className="underline text-sm">Back to dashboard</Link>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      {!error && matches.length === 0 && (
        <div className="border p-6 rounded text-center space-y-2">
          <p className="font-semibold">No matches yet</p>
          <p className="text-sm text-slate-600">Save your profile first (My Profile), or try again later.</p>
          <Link to="/profile" className="underline text-sm">Go to My Profile</Link>
        </div>
      )}

      {matches.length > 0 && (
        <div className="flex flex-wrap gap-3 items-center">
          <input
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            placeholder="Filter by area"
            className="border p-2 rounded flex-1 min-w-[200px]"
          />
          <select
            value={order}
            onChange={(e) => setOrder(e.target.value as "desc" | "asc")}
            className="border p-2 rounded"
          >
            <option value="desc">Highest score first</option>
            <option value="asc">Lowest score first</option>
          </select>
        </div>
      )}

      {matches.length > 0 && visible.length === 0 && (
        <p className="text-sm text-slate-600">No roommates match this area filter.</p>
      )}

      <div className="space-y-4">
        {visible.map((m) => (
          <div key={m.user.id} className="border rounded p-5 space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">{m.user.name}</h2>
              <span className={`${scoreColor(m.score)} text-white px-3 py-1 rounded text-sm font-bold`}>
                {m.score}%
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm text-slate-700">
              <p>Budget: {m.profile.budgetMin} - {m.profile.budgetMax}</p>
              <p>Area: {m.profile.area}</p>
              <p>Sleep: {m.profile.sleepType === "early" ? "Early bird" : "Night owl"}</p>
              <p>Cleanliness: {m.profile.cleanliness} / 5</p>
              <p>Food: {m.profile.food === "veg" ? "Vegetarian" : "Non-vegetarian"}</p>
              <p>Guests: {m.profile.guestPolicy}</p>
              <p>Smoker: {m.profile.smoking ? "Yes" : "No"}</p>
              <p>Drinks: {m.profile.drinking ? "Yes" : "No"}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}