const { z } = require("zod")

const email = z.string("Please provide an email").trim().pipe(z.email("Please provide a valid email address"))

const registerSchema = z.object({
    username: z.string("Please provide a username").trim()
        .min(3, "Username must be at least 3 characters")
        .max(30, "Username must be at most 30 characters"),
    email,
    password: z.string("Please provide a password")
        .min(8, "Password must be at least 8 characters")
        // bcrypt ignores everything after 72 bytes
        .refine((value) => Buffer.byteLength(value) <= 72, "Password is too long")
})

const loginSchema = z.object({
    email,
    password: z.string("Please provide a password").min(1, "Please provide a password")
})

module.exports = { registerSchema, loginSchema }
