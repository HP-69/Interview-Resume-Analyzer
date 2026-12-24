const express = require("express")
const { isValidObjectId } = require("mongoose")
const authMiddleware = require("../middlewares/auth.middleware")
const interviewController = require("../controllers/interview.controller")
const upload = require("../middlewares/file.middleware")
const { aiLimiter } = require("../middlewares/rateLimit.middleware")
const { validateBody } = require("../middlewares/validate.middleware")
const { generateReportSchema } = require("../validators/interview.validator")

const interviewRouter = express.Router()

/* every interview route is private */
interviewRouter.use(authMiddleware.authUser)

interviewRouter.param("interviewId", (req, res, next, interviewId) => {
    if (!isValidObjectId(interviewId)) {
        return res.status(404).json({ message: "Interview report not found." })
    }

    next()
})


/**
 * @route POST /api/interview/
 * @description generate new interview report on the basis of user self description, resume (pdf or docx) and job description.
 * @access private
 */
interviewRouter.post("/", aiLimiter, upload.single("resume"), validateBody(generateReportSchema), interviewController.generateInterViewReportController)

/**
 * @route GET /api/interview/
 * @description get all interview reports of logged in user.
 * @access private
 */
interviewRouter.get("/", interviewController.getAllInterviewReportsController)


/**
 * @route GET /api/interview/report/:interviewId
 * @description get interview report by interviewId.
 * @access private
 */
interviewRouter.get("/report/:interviewId", interviewController.getInterviewReportByIdController)


/**
 * @route DELETE /api/interview/report/:interviewId
 * @description delete interview report by interviewId.
 * @access private
 */
interviewRouter.delete("/report/:interviewId", interviewController.deleteInterviewReportController)


/**
 * @route POST /api/interview/resume/pdf/:interviewId
 * @description generate resume pdf on the basis of user self description, resume content and job description.
 * @access private
 */
interviewRouter.post("/resume/pdf/:interviewId", aiLimiter, interviewController.generateResumePdfController)



module.exports = interviewRouter
