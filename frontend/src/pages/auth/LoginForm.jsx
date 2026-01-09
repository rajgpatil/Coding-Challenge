import './LoginForm.css'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authAPI } from '../../api/endpoints'
import { useAuth } from '../../context/AuthContext'

const LoginForm = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await authAPI.login(email, password)

      if (response.success) {
        const user = response.data.user
        const token = response.data.token

        login(user, token)

        if (user.role === 'admin') {
          navigate('/admin')
        } else if (user.role === 'normal_user') {
          navigate('/user')
        } else if (user.role === 'store_owner') {
          navigate('/store-owner')
        } else {
          navigate('/')
        }
      }
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }


  return (
    <div className="login-container">
      <div className="login-form">
        <h1>Store Rating Platform</h1>
        <h2>Login</h2>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="username"
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="form-footer">
          <p>Don't have an account?</p>
          <button
            type="button"
            className="btn-link"
            onClick={() => navigate('/signup')}
          >
            Sign Up Here
          </button>
        </div>
      </div>
    </div>
  )
}

export default LoginForm
