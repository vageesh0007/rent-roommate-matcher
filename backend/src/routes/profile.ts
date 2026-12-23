// import { Router, Request, Response, NextFunction } from "express"
// import jwt from "jsonwebtoken"
// import { prisma } from "../prisma"

// const router = Router()

// // Token check karke userId nikaalna
// function requireAuth(req: Request, res: Response, next: NextFunction) {
//   const header = req.headers.authorization
//   if (!header || !header.startsWith("Bearer ")) {
//     return res.status(401).json({ error: "Login required" })
//   }
//   try {
//     const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET as string) as { userId: string }
//     ;(req as any).userId = payload.userId
//     next()
//   } catch {
//     return res.status(401).json({ error: "Invalid token" })
//   }
// }

// // GET /api/profile
// router.get("/", requireAuth, async (req, res) => {
//   try {
//     const profile = await prisma.profile.findUnique({ where: { userId: (req as any).userId } })
//     res.json({ profile })
//   } catch {
//     res.status(500).json({ error: "Server error" })
//   }
// })

// // PUT /api/profile
// router.put("/", requireAuth, async (req, res) => {
//   const b = req.body
//   const userId = (req as any).userId

//   if (!Number.isInteger(b.budgetMin) || !Number.isInteger(b.budgetMax) || b.budgetMin < 0 || b.budgetMax < 0)
//     return res.status(400).json({ error: "Budget must be whole numbers >= 0" })
//   if (b.budgetMin > b.budgetMax)
//     return res.status(400).json({ error: "Minimum budget cannot be more than maximum budget" })
//   if (typeof b.area !== "string" || b.area.trim().length < 2 || b.area.length > 100)
//     return res.status(400).json({ error: "Area must be 2 to 100 characters" })
//   if (!["early", "night"].includes(b.sleepType))
//     return res.status(400).json({ error: "Invalid sleepType" })
//   if (!Number.isInteger(b.cleanliness) || b.cleanliness < 1 || b.cleanliness > 5)
//     return res.status(400).json({ error: "Cleanliness must be 1 to 5" })
//   if (!["veg", "nonveg"].includes(b.food))
//     return res.status(400).json({ error: "Invalid food" })
//   if (typeof b.smoking !== "boolean" || typeof b.drinking !== "boolean")
//     return res.status(400).json({ error: "smoking and drinking must be true or false" })
//   if (!["rare", "sometimes", "often"].includes(b.guestPolicy))
//     return res.status(400).json({ error: "Invalid guestPolicy" })

//   try {
//     const data = {
//       budgetMin: b.budgetMin,
//       budgetMax: b.budgetMax,
//       area: b.area.trim(),
//       sleepType: b.sleepType,
//       cleanliness: b.cleanliness,
//       food: b.food,
//       smoking: b.smoking,
//       drinking: b.drinking,
//       guestPolicy: b.guestPolicy,
//     }
//     const profile = await prisma.profile.upsert({
//       where: { userId },
//       update: data,
//       create: { ...data, userId },
//     })
//     res.json({ profile })
//   } catch {
//     res.status(500).json({ error: "Server error" })
//   }
// })

// export default router



import { Router, Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { prisma } from "../prisma"

const router = Router()


// 1. Verify token and extract userId
function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Login required"
    })
  }

  try {
    const payload = jwt.verify(
      header.slice(7),
      process.env.JWT_SECRET as string,
      { algorithms: ["HS256"] }
    )

    if (
      typeof payload === "string" ||
      typeof payload.userId !== "string" ||
      !payload.userId
    ) {
      return res.status(401).json({
        error: "Invalid token"
      })
    }

    ;(req as any).userId = payload.userId

    next()

  } catch {
    return res.status(401).json({
      error: "Invalid token"
    })
  }
}

// 2. GET /api/profile
// Retrieve the logged-in user's profile

router.get("/", requireAuth, async (req, res) => {
  try {
    const profile = await prisma.profile.findUnique({
      where: {
        userId: (req as any).userId
      }
    })

    res.json({ profile })

  } catch (error) {
    console.error("Profile fetch error:", error)

    res.status(500).json({
      error: "Server error"
    })
  }
})

// 3. PUT /api/profile
// Create or update the user's profile

router.put("/", requireAuth, async (req, res) => {
  const b = req.body
  const userId = (req as any).userId

  // Budget validation
  if (
    !Number.isInteger(b.budgetMin) ||
    !Number.isInteger(b.budgetMax) ||
    b.budgetMin < 0 ||
    b.budgetMax < 0
  ) {
    return res.status(400).json({
      error: "Budget must be whole numbers >= 0"
    })
  }

  if (b.budgetMin > b.budgetMax) {
    return res.status(400).json({
      error: "Minimum budget cannot be more than maximum budget"
    })
  }

  // Area validation
  if (
    typeof b.area !== "string" ||
    b.area.trim().length < 2 ||
    b.area.length > 100
  ) {
    return res.status(400).json({
      error: "Area must be 2 to 100 characters"
    })
  }

  // Sleep type validation
  if (!["early", "night"].includes(b.sleepType)) {
    return res.status(400).json({
      error: "Invalid sleepType"
    })
  }

  // Cleanliness validation
  if (
    !Number.isInteger(b.cleanliness) ||
    b.cleanliness < 1 ||
    b.cleanliness > 5
  ) {
    return res.status(400).json({
      error: "Cleanliness must be 1 to 5"
    })
  }

  // Food preference validation
  if (!["veg", "nonveg"].includes(b.food)) {
    return res.status(400).json({
      error: "Invalid food"
    })
  }

  // Smoking and drinking validation
  if (
    typeof b.smoking !== "boolean" ||
    typeof b.drinking !== "boolean"
  ) {
    return res.status(400).json({
      error: "smoking and drinking must be true or false"
    })
  }

  // Guest policy validation
  if (
    !["rare", "sometimes", "often"].includes(b.guestPolicy)
  ) {
    return res.status(400).json({
      error: "Invalid guestPolicy"
    })
  }

  // 4. Save profile in Neon database
  try {
    const data = {
      budgetMin: b.budgetMin,
      budgetMax: b.budgetMax,
      area: b.area.trim(),
      sleepType: b.sleepType,
      cleanliness: b.cleanliness,
      food: b.food,
      smoking: b.smoking,
      drinking: b.drinking,
      guestPolicy: b.guestPolicy,
    }

    const profile = await prisma.profile.upsert({
      where: { userId },
      update: data,
      create: {
        ...data,
        userId
      },
    })

    res.json({ profile })

  } catch (error) {
    console.error("Profile save error:", error)

    res.status(500).json({
      error: "Server error"
    })
  }
})

export default router
