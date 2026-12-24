import { Navigate, Outlet, useLocation } from "react-router"
import AppHeader from "../../../components/AppHeader"
import StatusScreen from "../../../components/StatusScreen"
import { useAuth } from "../hooks/useAuth"

/** Layout for pages that need a logged in user. */
const Protected = () => {
    const { loading, user } = useAuth()
    const location = useLocation()

    if (loading) {
        return <StatusScreen message='Loading...' />
    }

    if (!user) {
        return <Navigate to='/login' replace state={{ from: location.pathname }} />
    }

    return (
        <>
            <AppHeader />
            <Outlet />
        </>
    )
}

export default Protected
