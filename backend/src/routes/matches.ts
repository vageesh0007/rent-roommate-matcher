
import { Router, Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { prisma } from "../prisma"
import { computeScore, hasBudgetOverlap } from "../lib/score"

const router = Router()

// 1. Verify JWT token
function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Login required" })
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
      return res.status(401).json({ error: "Invalid token" })
    }

    ;(req as any).userId = payload.userId
    next()

  } catch {
    return res.status(401).json({ error: "Invalid token" })
  }
}

// 2. GET /api/matches
router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId

    // Find current user's profile
    const me = await prisma.profile.findUnique({
      where: { userId }
    })

    // Return empty list if profile does not exist
    if (!me) {
      return res.json({ matches: [] })
    }

    // 3. Fetch other users' profiles
    const others = await prisma.profile.findMany({
      where: {
        userId: {
          not: userId
        }
      },
      select: {
        budgetMin: true,
        budgetMax: true,
        area: true,
        sleepType: true,
        cleanliness: true,
        food: true,
        smoking: true,
        drinking: true,
        guestPolicy: true,
        user: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    // 4. Filter, calculate scores and sort
    const matches = others
      .filter(other => hasBudgetOverlap(me, other))
      .map(other => {
        const { user, ...profile } = other

        return {
          user,
          score: computeScore(me, profile),
          profile
        }
      })
      .sort((a, b) => b.score - a.score)

    // 5. Return final matches
    return res.json({ matches })

  } catch (error) {
    console.error("Matches API error:", error)
    return res.status(500).json({ error: "Server error" })
  }
})

export default router
