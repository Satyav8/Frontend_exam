import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Cookies from 'js-cookie'
import '../styles/LoginPage.css'

const API = 'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/auth/signin'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errMsg, setErrMsg] = useState('')
  const nav = useNavigate()

  async function onSignIn(e) {
    e.preventDefault()
    setErrMsg('')
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const json = await res.json()
      if (res.ok && json.data?.token) {
        Cookies.set('jwt_token', json.data.token)
        nav('/')
      } else {
        setErrMsg(json.message || 'Invalid email or password')
      }
    } catch {
      setErrMsg('Invalid email or password')
    }
  }

  return (
    <div className="auth-page">
      <div className="signin-box">
        <h1 className="brand-name">Go Business</h1>
        <p className="tagline">Sign in to open your referral dashboard.</p>
        <form onSubmit={onSignIn} className="signin-form">
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="text"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>
          {errMsg && <p className="err-msg" role="alert">{errMsg}</p>}
          <button type="submit" className="submit-btn">Sign in</button>
        </form>
      </div>
    </div>
  )
}
