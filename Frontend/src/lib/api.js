import axios from "axios"

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
    withCredentials: true
})

/**
 * @description Call `handler` whenever the API says the session is missing or expired.
 * Returns a function that removes the handler.
 */
export function onUnauthorized(handler) {
    const id = api.interceptors.response.use(undefined, (error) => {
        if (error.response?.status === 401) {
            handler()
        }

        return Promise.reject(error)
    })

    return () => api.interceptors.response.eject(id)
}

/**
 * @description Get a message to show the user from a failed request.
 */
export async function getErrorMessage(error) {
    if (!error.response) {
        return "Can't reach the server. Check your connection and try again."
    }

    let { data } = error.response

    // Requests for a file receive their error body as a blob too.
    if (data instanceof Blob) {
        try {
            data = JSON.parse(await data.text())
        } catch {
            data = null
        }
    }

    return data?.message || "Something went wrong. Please try again."
}
