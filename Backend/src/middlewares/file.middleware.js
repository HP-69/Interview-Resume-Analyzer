const path = require("path")
const multer = require("multer")
const AppError = require("../utils/AppError")

const ALLOWED_EXTENSIONS = [ ".pdf", ".docx" ]

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    },
    fileFilter: (req, file, cb) => {
        if (!ALLOWED_EXTENSIONS.includes(path.extname(file.originalname).toLowerCase())) {
            return cb(new AppError(400, "Resume must be a PDF or DOCX file."))
        }

        cb(null, true)
    }
})


module.exports = upload
