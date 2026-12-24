import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'
import { useSubmit } from '../hooks/useSubmit'

const Login = () => {

    const { handleLogin } = useAuth()
    const location = useLocation()

    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")

    // GuestOnly redirects once the user is set.
    const { submitting, error, handleSubmit } = useSubmit(() => handleLogin({ email, password }))

    return (
        <main className='auth-page'>
            <div className="form-container">
                <h1>Login</h1>
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input
                            value={email}
                            onChange={(e) => { setEmail(e.target.value) }}
                            required autoComplete='email'
                            type="email" id="email" name='email' placeholder='Enter email address' />
                    </div>
                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input
                            value={password}
                            onChange={(e) => { setPassword(e.target.value) }}
                            required autoComplete='current-password'
                            type="password" id="password" name='password' placeholder='Enter password' />
                    </div>
                    {error && <p className='form-error' role='alert'>{error}</p>}
                    <button className='button primary-button' disabled={submitting}>
                        {submitting ? 'Logging in...' : 'Login'}
                    </button>
                </form>
                <p>Don't have an account? <Link to="/register" state={location.state}>Register</Link></p>
            </div>
        </main>
    )
}

export default Login
