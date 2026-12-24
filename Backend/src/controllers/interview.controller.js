const { generateInterviewReport, generateResumePdf } = require("../services/ai.service")
const { extractResumeText } = require("../services/resume.service")
const interviewReportModel = require("../models/interviewReport.model")
const AppError = require("../utils/AppError")


/**
 * @description Find a report that belongs to the logged in user, or respond with 404.
 */
async function findOwnReport(req) {
    const interviewReport = await interviewReportModel.findOne({ _id: req.params.interviewId, user: req.user.id })

    if (!interviewReport) {
        throw new AppError(404, "Interview report not found.")
    }

    return interviewReport
}


/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */
async function generateInterViewReportController(req, res) {

    const { selfDescription, jobDescription } = req.body

    if (!req.file && !selfDescription) {
        throw new AppError(400, "Please provide a resume or a self description.")
    }

    const resume = req.file ? await extractResumeText(req.file.buffer) : ""

    const interViewReportByAi = await generateInterviewReport({ resume, selfDescription, jobDescription })

    const interviewReport = await interviewReportModel.create({
        ...interViewReportByAi,
        user: req.user.id,
        resume,
        selfDescription,
        jobDescription
    })

    res.status(201).json({
        message: "Interview report generated successfully.",
        interviewReport
    })

}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {

    const interviewReport = await findOwnReport(req)

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    })
}


/** 
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    const interviewReports = await interviewReportModel
        .find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .select("title matchScore createdAt")

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports
    })
}


/**
 * @description Controller to delete an interview report.
 */
async function deleteInterviewReportController(req, res) {
    const interviewReport = await findOwnReport(req)

    await interviewReport.deleteOne()

    res.status(200).json({
        message: "Interview report deleted successfully."
    })
}


/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
    const { id, resume, jobDescription, selfDescription } = await findOwnReport(req)

    const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${id}.pdf`
    })

    res.send(pdfBuffer)
}

module.exports = {
    generateInterViewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController,
    deleteInterviewReportController,
    generateResumePdfController
}
