import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'
import { useSubmit } from '../hooks/useSubmit'

const Register = () => {

    const { handleRegister } = useAuth()
    const location = useLocation()

    const [ username, setUsername ] = useState("")
    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")

    // GuestOnly redirects once the user is set.
    const { submitting, error, handleSubmit } = useSubmit(() => handleRegister({ username, email, password }))

    return (
        <main className='auth-page'>
            <div className="form-container">
                <h1>Register</h1>

                <form onSubmit={handleSubmit}>

                    <div className="input-group">
                        <label htmlFor="username">Username</label>
                        <input
                            value={username}
                            onChange={(e) => { setUsername(e.target.value) }}
                            required minLength={3} maxLength={30} autoComplete='username'
                            type="text" id="username" name='username' placeholder='Enter username' />
                    </div>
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
                            required minLength={8} autoComplete='new-password'
                            type="password" id="password" name='password' placeholder='At least 8 characters' />
                    </div>

                    {error && <p className='form-error' role='alert'>{error}</p>}
                    <button className='button primary-button' disabled={submitting}>
                        {submitting ? 'Creating account...' : 'Register'}
                    </button>

                </form>

                <p>Already have an account? <Link to="/login" state={location.state}>Login</Link></p>
            </div>
        </main>
    )
}

export default Register
