const REQUIRED_VARIABLES = [ "MONGO_URI", "JWT_SECRET", "GOOGLE_GENAI_API_KEY" ]

/**
 * @description Fail fast with a readable message instead of breaking on the first request.
 */
function assertRequiredEnv() {
    const missing = REQUIRED_VARIABLES.filter((name) => !process.env[ name ])

    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(", ")}. See .env.example.`)
    }
}

module.exports = { assertRequiredEnv }
