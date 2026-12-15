import { API_URL } from './config.js'

export async function requestJson(path, options = {}, { includeToken = false } = {}) {
    const response = await fetch(`${API_URL}${path}`, options)
    let body

    try {
        body = await response.json()
    } catch {
        throw new Error(`Request failed (HTTP ${response.status})`)
    }

    if (!response.ok || body.success === false) {
        const error = body.error
        const message = typeof error === 'string'
            ? error
            : error?.message || body.message || `Request failed (HTTP ${response.status})`
        const details = Array.isArray(error?.details) ? error.details.join(' ') : ''
        throw new Error(details ? `${message} ${details}` : message)
    }

    if (includeToken && body.token) {
        return { ...body.data, token: body.token }
    }

    return body.data ?? body
}
