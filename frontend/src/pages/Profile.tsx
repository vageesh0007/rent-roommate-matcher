import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getProfile, saveProfile } from "../lib/api"

const schema = z
  .object({
    budgetMin: z.number().min(0, "Minimum budget must be 0 or more"),
    budgetMax: z.number().min(0, "Maximum budget must be 0 or more"),
    area: z.string().min(2, "Please enter an area"),
    sleepType: z.enum(["early", "night"]),
    cleanliness: z.number().int().min(1).max(5),
    food: z.enum(["veg", "nonveg"]),
    smoking: z.boolean(),
    drinking: z.boolean(),
    guestPolicy: z.enum(["rare", "sometimes", "often"]),
  })
  .refine((d) => d.budgetMin <= d.budgetMax, {
    message: "Minimum budget cannot be more than maximum budget",
    path: ["budgetMax"],
  })

type FormData = z.infer<typeof schema>

const defaultValues: FormData = {
  budgetMin: 5000,
  budgetMax: 12000,
  area: "",
  sleepType: "early",
  cleanliness: 3,
  food: "veg",
  smoking: false,
  drinking: false,
  guestPolicy: "sometimes",
}

export default function Profile() {
  const navigate = useNavigate()
  const token = localStorage.getItem("token")
  const [loading, setLoading] = useState(true)
  const [serverError, setServerError] = useState("")
  const [successMessage, setSuccessMessage] = useState("")

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues,
  })

  useEffect(() => {
    if (!token) {
      navigate("/login")
      return
    }
    getProfile(token)
      .then((profile) => {
        if (profile) reset(profile)
      })
      .catch((e) => setServerError((e as Error).message))
      .finally(() => setLoading(false))
  }, [token, navigate, reset])

  const onSubmit = async (data: FormData) => {
    try {
      setServerError("")
      setSuccessMessage("")
      if (!token) return navigate("/login")
      await saveProfile(token, data)
      setSuccessMessage("Profile saved successfully")
    } catch (e) {
      setServerError((e as Error).message)
    }
  }

  if (loading) return <p className="p-8">Loading...</p>

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-md mx-auto p-8 space-y-4">
      <h1 className="text-2xl font-bold">My Profile</h1>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm">Min budget</label>
          <input type="number" {...register("budgetMin", { valueAsNumber: true })} className="w-full border p-2 rounded" />
          {errors.budgetMin && <p className="text-red-500 text-sm">{errors.budgetMin.message}</p>}
        </div>
        <div>
          <label className="text-sm">Max budget</label>
          <input type="number" {...register("budgetMax", { valueAsNumber: true })} className="w-full border p-2 rounded" />
          {errors.budgetMax && <p className="text-red-500 text-sm">{errors.budgetMax.message}</p>}
        </div>
      </div>

      <div>
        <label className="text-sm">Area</label>
        <input {...register("area")} placeholder="e.g. Gomti Nagar" className="w-full border p-2 rounded" />
        {errors.area && <p className="text-red-500 text-sm">{errors.area.message}</p>}
      </div>

      <div>
        <label className="text-sm">Sleep schedule</label>
        <select {...register("sleepType")} className="w-full border p-2 rounded">
          <option value="early">Early bird</option>
          <option value="night">Night owl</option>
        </select>
      </div>

      <div>
        <label className="text-sm">Cleanliness (1 = messy, 5 = very clean)</label>
        <input type="number" {...register("cleanliness", { valueAsNumber: true })} className="w-full border p-2 rounded" />
        {errors.cleanliness && <p className="text-red-500 text-sm">{errors.cleanliness.message}</p>}
      </div>

      <div>
        <label className="text-sm">Food</label>
        <select {...register("food")} className="w-full border p-2 rounded">
          <option value="veg">Vegetarian</option>
          <option value="nonveg">Non-vegetarian</option>
        </select>
      </div>

      <div>
        <label className="text-sm">Guest policy</label>
        <select {...register("guestPolicy")} className="w-full border p-2 rounded">
          <option value="rare">Rarely</option>
          <option value="sometimes">Sometimes</option>
          <option value="often">Often</option>
        </select>
      </div>

      <div className="flex gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register("smoking")} /> Smoker
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register("drinking")} /> Drinks alcohol
        </label>
      </div>

      {errors.root && <p className="text-red-500 text-sm">{errors.root.message}</p>}
      {serverError && <p className="text-red-500 text-sm">{serverError}</p>}
      {successMessage && <p className="text-green-600 text-sm">{successMessage}</p>}

      <button disabled={isSubmitting} className="w-full bg-slate-800 text-white p-2 rounded">
        {isSubmitting ? "Saving..." : "Save profile"}
      </button>
    </form>
  )
}