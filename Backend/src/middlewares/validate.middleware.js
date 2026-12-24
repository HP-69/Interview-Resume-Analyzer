/**
 * @description Validate req.body against a zod schema and replace it with the parsed value.
 */
function validateBody(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body ?? {})

        if (!result.success) {
            return res.status(400).json({ message: result.error.issues[ 0 ].message })
        }

        req.body = result.data
        next()
    }
}

module.exports = { validateBody }
