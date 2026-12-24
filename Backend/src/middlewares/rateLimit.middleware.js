const { rateLimit, ipKeyGenerator } = require("express-rate-limit")

const FIFTEEN_MINUTES = 15 * 60 * 1000
const ONE_HOUR = 60 * 60 * 1000

/**
 * @description Slow down password guessing. Successful requests are not counted.
 */
const authLimiter = rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit: 20,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many attempts. Please try again in a few minutes." }
})

/**
 * @description Cap paid AI calls per user. Must run after authUser.
 */
const aiLimiter = rateLimit({
    windowMs: ONE_HOUR,
    limit: 20,
    keyGenerator: (req) => req.user?.id ?? ipKeyGenerator(req.ip),
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "You have reached the hourly limit for AI requests. Please try again later." }
})

module.exports = { authLimiter, aiLimiter }
