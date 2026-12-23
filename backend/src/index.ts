
import "dotenv/config"
import authRouter from "./routes/auth"
import profileRouter from "./routes/profile"
import matchesRouter from "./routes/matches"

import express from "express"
import cors from "cors"

const app = express()
app.use(cors({ origin: "http://localhost:5173" }))
app.use(express.json())

app.use("/api/auth", authRouter)
app.use("/api/profile", profileRouter)
app.use("/api/matches", matchesRouter)

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" })
})

app.listen(5001, () => {
  console.log("Server chal raha hai: http://localhost:5001")
})
