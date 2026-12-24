import { useState } from "react"
import { getErrorMessage } from "../../../lib/api"

/**
 * @description Form submit handler that tracks progress and the error to show.
 */
export const useSubmit = (action) => {
    const [ submitting, setSubmitting ] = useState(false)
    const [ error, setError ] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSubmitting(true)

        try {
            await action()
        } catch (err) {
            setError(await getErrorMessage(err))
        } finally {
            setSubmitting(false)
        }
    }

    return { submitting, error, handleSubmit }
}
