/**
 * @description An error whose message is safe to show to the client.
 */
class AppError extends Error {
    constructor(status, message, options) {
        super(message, options)
        this.name = "AppError"
        this.status = status
    }
}

module.exports = AppError
