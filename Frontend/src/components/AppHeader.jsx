import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../features/auth/hooks/useAuth'
import { getErrorMessage } from '../lib/api'

const AppHeader = () => {
    const { user, handleLogout } = useAuth()
    const [ error, setError ] = useState("")

    const onLogout = async () => {
        setError("")
        try {
            await handleLogout()
        } catch (err) {
            setError(await getErrorMessage(err))
        }
    }

    return (
        <header className='app-header'>
            <Link to='/' className='app-header__brand'>AI <span className='highlight'>Interview Prep</span></Link>
            <div className='app-header__user'>
                {error && <span className='form-error' role='alert'>{error}</span>}
                <span className='app-header__name'>{user.username}</span>
                <button type='button' className='app-header__logout' onClick={onLogout}>Log out</button>
            </div>
        </header>
    )
}

export default AppHeader
