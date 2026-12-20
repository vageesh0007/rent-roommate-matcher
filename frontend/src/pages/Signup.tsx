import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useNavigate } from "react-router-dom"
import { useState } from "react"
import { signup } from "../lib/api"

const schema = z.object({
  name: z.string().min(2, "Naam kam se kam 2 characters"),
  email: z.email("Valid email daalo"),
  password: z.string().min(6, "Password kam se kam 6 characters"),
})
type FormData = z.infer<typeof schema>

export default function Signup() {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState("")
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    try {
      setServerError("")
      const res = await signup(data.name, data.email, data.password)
      localStorage.setItem("token", res.token)
      navigate("/dashboard")
    } catch (e) {
      setServerError((e as Error).message)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-sm mx-auto p-8 space-y-4">
      <h1 className="text-2xl font-bold">Signup</h1>

      <input {...register("name")} placeholder="Naam" className="w-full border p-2 rounded" />
      {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}

      <input {...register("email")} placeholder="Email" className="w-full border p-2 rounded" />
      {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}

      <input
        {...register("password")}
        type="password"
        placeholder="Password"
        className="w-full border p-2 rounded"
      />
      {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}

      {serverError && <p className="text-red-500 text-sm">{serverError}</p>}

      <button disabled={isSubmitting} className="w-full bg-slate-800 text-white p-2 rounded">
        {isSubmitting ? "Ruko..." : "Signup"}
      </button>
    </form>
  )
}