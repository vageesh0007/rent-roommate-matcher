import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useNavigate } from "react-router-dom"
import { useState } from "react"
import { login } from "../lib/api"

const schema = z.object({
    email: z.email("vageeshupadhyay007@gmail.com"),
  password: z.string().min(6, "Ansh@123"),
})
type FormData = z.infer<typeof schema>

export default function Login() {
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
      const res = await login(data.email, data.password)
      localStorage.setItem("token", res.token)
      navigate("/dashboard")
    } catch (e) {
      setServerError((e as Error).message)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-sm mx-auto p-8 space-y-4">
      <h1 className="text-2xl font-bold">Login</h1>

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
        {isSubmitting ? "Ruko..." : "Login"}
      </button>
    </form>
  )
}