import { useEffect, useState } from "react"
import { getErrorMessage } from "../../../lib/api"
import { deleteInterviewReport, getAllInterviewReports } from "../services/interview.api"

/**
 * @description Load the logged in user's report summaries.
 */
export const useReports = () => {
    const [ reports, setReports ] = useState([])
    const [ error, setError ] = useState("")

    useEffect(() => {
        let ignore = false

        const load = async () => {
            try {
                const data = await getAllInterviewReports()
                if (!ignore) setReports(data.interviewReports)
            } catch (err) {
                const message = await getErrorMessage(err)
                if (!ignore) setError(message)
            }
        }

        load()

        return () => { ignore = true }
    }, [])

    const removeReport = async (id) => {
        setError("")
        try {
            await deleteInterviewReport(id)
            setReports((current) => current.filter((report) => report._id !== id))
        } catch (err) {
            setError(await getErrorMessage(err))
        }
    }

    return { reports, error, removeReport }
}
