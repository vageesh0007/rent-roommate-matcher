import { Router } from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { prisma } from "../prisma"
import "dotenv/config"

const authRouter = Router()
const jwtSecret = process.env.JWT_SECRET

if (!jwtSecret) {
  throw new Error("JWT_SECRET is missing")
}

authRouter.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body ?? {}

    // 1. Validate input
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        message: "Invalid name, email or password"
      })
    }

    // 2. Check duplicate email
    const existingUser = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() }
    })

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      })
    }

    // 3. Hash the password
    const passwordHash = await bcrypt.hash(password, 12)

// 4. Save user in database
const user = await prisma.user.create({
  data: {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash
  },
  select: {
    id: true,
    name: true,
    email: true,
    createdAt: true
  }
})

// 5. Generate JWT token
const token = jwt.sign(
  { userId: user.id },
  jwtSecret,
  { expiresIn: "7d" }
)

// 6. Return response
return res.status(201).json({
  message: "Signup successful",
  token,
  user
})
} catch (error) {

  // Handle duplicate email error
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  ) {
    return res.status(409).json({
      message: "Email already registered"
    })
  }

  console.error("Signup failed")

  return res.status(500).json({
    message: "Internal server error"
  })
}
})


authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body ?? {}

    // 1. Validate input
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        message: "Valid email and password are required"
      })
    }

    // 2. Find user in database
    const user = await prisma.user.findUnique({
      where: {
        email: email.trim().toLowerCase()
      }
    })

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      })
    }

    // 3. Verify password
    const isMatch = await bcrypt.compare(
      password,
      user.passwordHash
    )

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      })
    }

    // 4. Generate JWT token
    const token = jwt.sign(
      { userId: user.id },
      jwtSecret,
      { expiresIn: "7d" }
    )

    // 5. Return response
    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    })

  } catch (error) {
    console.error("Login failed")

    return res.status(500).json({
      message: "Internal server error"
    })
  }
})


authRouter.get("/me", async (req, res) => {

  // 1. Get authorization header
  const authHeader = req.headers.authorization

  // 2. Check whether token is provided
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Token is required"
    })
  }

  // 3. Extract token
  const token = authHeader.slice(7)

  let userId: string

  // 4. Verify token
  try {
    const decoded = jwt.verify(token, jwtSecret, {
      algorithms: ["HS256"]
    })

    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "string"
    ) {
      return res.status(401).json({
        message: "Invalid token"
      })
    }

    userId = decoded.userId

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token"
    })
  }

  // 5. Find user in database
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true
      }
    })

    if (!user) {
      return res.status(401).json({
        message: "User not found"
      })
    }

    // 6. Return user details
    return res.status(200).json({ user })

  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    })
  }
})

export default authRouter