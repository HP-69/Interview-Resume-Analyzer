import { Navigate, Outlet, useLocation } from "react-router"
import StatusScreen from "../../../components/StatusScreen"
import { useAuth } from "../hooks/useAuth"

/** Layout for login and register: sends logged in users to the page they came for. */
const GuestOnly = () => {
    const { loading, user } = useAuth()
    const location = useLocation()

    if (loading) {
        return <StatusScreen message='Loading...' />
    }

    if (user) {
        return <Navigate to={location.state?.from || '/'} replace />
    }

    return <Outlet />
}

export default GuestOnly
