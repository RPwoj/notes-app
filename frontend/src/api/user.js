import { API_URL } from './config.js'

const TOKEN_KEY = 'auth_token'

function notifyAuthChange() {
    window.dispatchEvent(new Event('authchange'))
}

export function getStoredToken() {
    return localStorage.getItem(TOKEN_KEY)
}

export function removeStoredToken() {
    localStorage.removeItem(TOKEN_KEY)
    notifyAuthChange()
}

export async function isLoggedIn() {
    const token = getStoredToken()
    if (!token) return false

    const response = await fetch(`${API_URL}/check-login`, {
        headers: { Authorization: `Bearer ${token}` },
    })

    if (response.status === 401) {
        removeStoredToken()
        return false
    }
    if (!response.ok) {
        throw new Error(`Login check failed (HTTP ${response.status})`)
    }

    return true
}

export async function login(username, password) {
    const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: username, password }),
    })

    const data = await response.json()

    if (!response.ok) {
        throw new Error(data.message || 'Login failed')
    }

    if (data.token) {
        localStorage.setItem(TOKEN_KEY, data.token)
        notifyAuthChange()
    }

    return data
}

export async function register(username, password) {
    const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: username, password: password }),
    })

    const responseBody = await response.text()
    let data

    try {
        data = responseBody ? JSON.parse(responseBody) : {}
    } catch {
        throw new Error(`Registration failed (HTTP ${response.status})`)
    }

    if (!response.ok) {
        const errorMessage = Array.isArray(data.errors)
            ? data.errors.join(' ')
            : data.error || data.message || 'Registration failed'
        throw new Error(errorMessage)
    }

    return data
}

export async function getUserData() {
    const token = getStoredToken()
    const response = await fetch(`${API_URL}/current-user`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    })
    const result = await response.json()

    if (!response.ok) {
        throw new Error(result.error || result.message || 'Unable to load account details.')
    }

    return result
}

export async function updateUser(data) {
    const response = await fetch(`${API_URL}/edit-user`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getStoredToken()}`,
        },
        body: JSON.stringify(data),
    })
    const result = await response.json()

    if (!response.ok) {
        const errorMessage = Array.isArray(result.errors)
            ? result.errors.join(' ')
            : result.error || result.message || 'Unable to update your account.'
        throw new Error(errorMessage)
    }

    return result
}

export async function deleteUser() {
    const response = await fetch(`${API_URL}/user`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${getStoredToken()}`,
        },
    })
    const result = await response.json()

    if (!response.ok) {
        throw new Error(result.error || result.message || 'Unable to delete your account.')
    }

    return result
}