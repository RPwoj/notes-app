import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getStoredToken } from '../api/user.js'

export default function Header() {
    const [loggedIn, setLoggedIn] = useState(() => Boolean(getStoredToken()))

    useEffect(() => {
        const syncLoginState = () => setLoggedIn(Boolean(getStoredToken()))
        window.addEventListener('storage', syncLoginState)
        window.addEventListener('authchange', syncLoginState)
        return () => {
            window.removeEventListener('storage', syncLoginState)
            window.removeEventListener('authchange', syncLoginState)
        }
    }, [])

    const links = [
        ...(loggedIn
            ? [
            { label: 'Notes', to: '/notes', style: 'btn--blue' },
            { label: 'My account', to: '/my-account', style: 'btn--green' },
            { label: 'Log out', to: '/logout', style: 'btn--red' },
            ]
            : [
            { label: 'Login', to: '/login', style: 'btn--blue' },
            { label: 'Register', to: '/register', style: 'btn--green' },
            ]),
        { label: 'Privacy policy', to: '/privacy-policy', style: 'btn--yellow' },
    ]

    return (
        <header className="app-header">
            <Link className="app-header__brand" to={loggedIn ? '/notes' : '/login'}>
                Notes
            </Link>
            <nav aria-label="Main navigation">
                <ul className="app-header__list">
                    {links.map(({ label, to, style }) => (
                        <li key={to}>
                            <Link className={`btn app-header__link ${style}`} to={to}>
                                {label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </header>
    )
}
