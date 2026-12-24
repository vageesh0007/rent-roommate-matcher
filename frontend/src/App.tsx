import { Routes, Route, Navigate } from "react-router-dom"

import Login from "./pages/Login"
import Signup from "./pages/Signup"
import Dashboard from "./pages/Dashboard"
import Profile from "./pages/Profile"
import Matches from "./pages/Matches"
import Listings from "./pages/Listing"
import ListingForm from "./pages/ListingForm"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/matches" element={<Matches />} />

      <Route path="/listings" element={<Listings />} />
      <Route path="/listings/new" element={<ListingForm />} />
      <Route path="/listings/edit/:id" element={<ListingForm />} />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
