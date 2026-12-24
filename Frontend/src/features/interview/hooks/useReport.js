import { useEffect, useState } from "react"
import { getErrorMessage } from "../../../lib/api"
import { getInterviewReportById } from "../services/interview.api"

const LOADING = { report: null, error: "" }

/**
 * @description Load one report. `report` and `error` are both empty while it is loading.
 */
export const useReport = (interviewId) => {
    const [ result, setResult ] = useState({ id: null, ...LOADING })

    useEffect(() => {
        let ignore = false

        const load = async () => {
            let next

            try {
                const data = await getInterviewReportById(interviewId)
                next = { id: interviewId, report: data.interviewReport, error: "" }
            } catch (err) {
                next = { id: interviewId, report: null, error: await getErrorMessage(err) }
            }

            if (!ignore) setResult(next)
        }

        load()

        return () => { ignore = true }
    }, [ interviewId ])

    // Never show the previous report while another one is loading.
    return result.id === interviewId ? result : LOADING
}
