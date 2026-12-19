import { useEffect, useState } from "react"

export default function App() {
  const [status, setStatus] = useState("loading...")

  useEffect(() => {
    fetch("http://localhost:5001/api/health")
      .then((res) => res.json())
      .then((data) => setStatus(data.status))
      .catch(() => setStatus("backend se connect nahi hua"))
  }, [])

  return (
    <h1 className="text-4xl font-bold text-slate-800 p-8">
      Backend status: {status}
    </h1>
  )
}
