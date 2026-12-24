const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")
const AppError = require("../utils/AppError")

const ONE_DAY_MS = 24 * 60 * 60 * 1000

const cookieOptions = () => ({
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production"
})

/**
 * @description Sign a JWT for the user and set it as a cookie.
 */
function startSession(res, user) {
    const token = jwt.sign(
        { id: user._id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )

    res.cookie("token", token, { ...cookieOptions(), maxAge: ONE_DAY_MS })
}

/**
 * @description Emails are stored in lowercase. Accounts created before that rule may still
 * have the casing they were registered with, so match on both.
 */
const emailCandidates = (email) => [ email.toLowerCase(), email ]

/**
 * @name registerUserController
 * @description register a new user, expects username, email and password in the request body
 * @access Public
 */
async function registerUserController(req, res) {

    const { username, email, password } = req.body

    const isUserAlreadyExists = await userModel.findOne({
        $or: [ { username }, { email: { $in: emailCandidates(email) } } ]
    })

    if (isUserAlreadyExists) {
        return res.status(409).json({
            message: "Account already exists with this email address or username"
        })
    }

    const hash = await bcrypt.hash(password, 10)

    let user

    try {
        user = await userModel.create({
            username,
            email: email.toLowerCase(),
            password: hash
        })
    } catch (err) {
        // Someone registered the same username or email since the check above.
        const duplicate = err.code === 11000 || err.cause?.code === 11000

        throw duplicate ? new AppError(409, "Account already exists with this email address or username") : err
    }

    startSession(res, user)


    res.status(201).json({
        message: "User registered successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })

}


/**
 * @name loginUserController
 * @description login a user, expects email and password in the request body
 * @access Public
 */
async function loginUserController(req, res) {

    const { email, password } = req.body

    const user = await userModel.findOne({ email: { $in: emailCandidates(email) } })

    if (!user) {
        return res.status(401).json({
            message: "Invalid email or password"
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
        return res.status(401).json({
            message: "Invalid email or password"
        })
    }

    startSession(res, user)
    res.status(200).json({
        message: "User logged in successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}


/**
 * @name logoutUserController
 * @description clear token from user cookie and add the token in blacklist
 * @access public
 */
async function logoutUserController(req, res) {
    const token = req.cookies.token

    if (token) {
        try {
            const { exp } = jwt.verify(token, process.env.JWT_SECRET)
            await tokenBlacklistModel.create({ token, expiresAt: new Date(exp * 1000) })
        } catch (err) {
            // Invalid or expired tokens can't be used, so there is nothing to blacklist.
            if (!(err instanceof jwt.JsonWebTokenError)) {
                throw err
            }
        }
    }

    res.clearCookie("token", cookieOptions())

    res.status(200).json({
        message: "User logged out successfully"
    })
}

/**
 * @name getMeController
 * @description get the current logged in user details.
 * @access private
 */
async function getMeController(req, res) {

    const user = await userModel.findById(req.user.id)

    if (!user) {
        return res.status(401).json({
            message: "Account no longer exists."
        })
    }

    res.status(200).json({
        message: "User details fetched successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })

}



module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
}