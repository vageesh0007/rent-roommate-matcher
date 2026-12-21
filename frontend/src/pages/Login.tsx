import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import { login } from "../lib/api"

const schema = z.object({
  email: z.email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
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

      {serverError && (
        <div className="border border-red-300 bg-red-50 p-3 rounded space-y-1">
          <p className="text-red-600 text-sm">{serverError}</p>
          <p className="text-sm">
            Login failed? If you don't have an account, please{" "}
            <Link to="/signup" className="underline font-semibold">
              sign up
            </Link>
            .
          </p>
        </div>
      )}

      <button disabled={isSubmitting} className="w-full bg-slate-800 text-white p-2 rounded">
        {isSubmitting ? "Logging in..." : "Login"}
      </button>

      <p className="text-sm">
        Don't have an account?{" "}
        <Link to="/signup" className="underline">
          Sign up
        </Link>
      </p>
    </form>
  )
}