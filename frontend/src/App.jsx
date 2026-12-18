import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Notes from './pages/Notes.jsx'
import Home from './pages/Home.jsx'
import MyAccount from './pages/MyAccount.jsx'
import PrivacyPolicy from './pages/PrivacyPolicy.jsx'
import Header from './components/Header.jsx'
import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'
import { isLoggedIn, removeStoredToken } from './api/user.js'

function AuthRoute({ children, requireLogin, allowLoggedIn = false }) {
  const [loggedIn, setLoggedIn] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    isLoggedIn().then(setLoggedIn).catch(setError)
  }, [])

  if (error) return <p role="alert">{error.message}</p>
  if (loggedIn === null) return null
  if (loggedIn !== requireLogin && !(allowLoggedIn && loggedIn)) {
    return <Navigate to={requireLogin ? '/login' : '/notes'} replace />
  }
  return children
}

const logout = () => {
  removeStoredToken();
}

function Logout() {
  const navigate = useNavigate()

  useEffect(() => {
    logout()
    navigate('/login', { replace: true })
  }, [navigate])

  return null
}

function App() {
  return (
    <BrowserRouter>
    <Header />
      <Routes>
        <Route
          path="/"
          element={
            <AuthRoute requireLogin={false} allowLoggedIn>
              <Home />
            </AuthRoute>
          }
        />
        <Route
          path="/login"
          element={
            <AuthRoute
              requireLogin={false}
              allowLoggedIn={new URLSearchParams(window.location.search).get('confirmed') === '1'}
            >
              <Login />
            </AuthRoute>
          }
        />
        <Route
          path="/notes"
          element={<AuthRoute requireLogin><Notes /></AuthRoute>}
        />
        <Route path="/my-account" element={<AuthRoute requireLogin><MyAccount /></AuthRoute>} />
        <Route path="/register" element={<Register />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/logout" element={<Logout />} />
      </Routes>
      <footer className="app-footer">
        <Link to="/privacy-policy">Privacy policy</Link>
      </footer>
    </BrowserRouter>
  );
}

export default App
