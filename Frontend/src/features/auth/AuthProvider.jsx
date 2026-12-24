import { useEffect, useState } from "react"
import { onUnauthorized } from "../../lib/api"
import { AuthContext } from "./auth.context"
import { getMe, login, logout, register } from "./services/auth.api"

export const AuthProvider = ({ children }) => {

    const [ user, setUser ] = useState(null)
    // True only while the existing session is being restored.
    const [ loading, setLoading ] = useState(true)

    useEffect(() => onUnauthorized(() => setUser(null)), [])

    useEffect(() => {
        let ignore = false

        getMe()
            .then((data) => { if (!ignore) setUser(data.user) })
            .catch(() => { /* not logged in */ })
            .finally(() => { if (!ignore) setLoading(false) })

        return () => { ignore = true }
    }, [])

    const handleLogin = async (credentials) => {
        const data = await login(credentials)
        setUser(data.user)
    }

    const handleRegister = async (details) => {
        const data = await register(details)
        setUser(data.user)
    }

    const handleLogout = async () => {
        await logout()
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, loading, handleLogin, handleRegister, handleLogout }}>
            {children}
        </AuthContext.Provider>
    )
}
