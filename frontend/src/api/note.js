import { getStoredToken } from './user.js'
import { requestJson } from './request.js'

export async function getAllUserNotes() {
    return requestJson('/note', {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${getStoredToken()}`
        },
    });
}

export async function getNote(noteId) {
    return requestJson(`/note/${noteId}`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${getStoredToken()}`
        },
    });
}

export async function createNote(data) {
    return requestJson('/note', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${getStoredToken()}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            title: data.title,
            content: data.content,
        }),
    });
}

export async function updateNote(id, title, content) {
    return requestJson(`/note/${id}`, {
        method: 'PATCH',
        headers: {
            Authorization: `Bearer ${getStoredToken()}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            title: title,
            content: content,
        }),
    });
}

export async function deleteNote(id) {
    return requestJson(`/note/${id}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${getStoredToken()}`,
            'Content-type': 'application/json'
        }
    });
}

export async function makeSummary() {
    return requestJson('/notes-summary', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${getStoredToken()}`
        },
    });
}