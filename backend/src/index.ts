import express from "express"
import cors from "cors"

const app = express()
app.use(cors({ origin: "http://localhost:5173" }))
app.use(express.json())

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" })
})

app.listen(5001, () => {
  console.log("Server chal raha hai: http://localhost:5001")
})