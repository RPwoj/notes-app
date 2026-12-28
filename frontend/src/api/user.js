import { API_URL } from './config.js'
import { requestJson } from './request.js'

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

export async function login(username, password, website = '') {
    const data = await requestJson('/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: username, password, website }),
    }, { includeToken: true })

    if (data.token) {
        localStorage.setItem(TOKEN_KEY, data.token)
        notifyAuthChange()
    }

    return data
}

export async function register(username, password, website = '') {
    return requestJson('/register', {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: username, password, website }),
    })
}

export async function getUserData() {
    const token = getStoredToken()
    return requestJson('/current-user', {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    })
}

export async function updateUser(data) {
    return requestJson('/edit-user', {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getStoredToken()}`,
        },
        body: JSON.stringify(data),
    })
}

export async function deleteUser() {
    return requestJson('/user', {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${getStoredToken()}`,
        },
    })
}