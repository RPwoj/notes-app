import { getStoredToken } from './user.js'
import { API_URL } from './config.js'

export async function getAllUserNotes() {
    const token = getStoredToken();

    const data = await fetch(`${API_URL}/note`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`
        },
    });

    const result = await data.json();

    return result;
}

export async function getNote(noteId) {
    const token = getStoredToken();

    const data = await fetch(`${API_URL}/note/${noteId}`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`
        },
    });

    const result = await data.json();

    return result;
}

export async function createNote(data) {
    const token = getStoredToken();

    const response = await fetch(`${API_URL}/note`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            title: data.title,
            content: data.content,
        }),
    });

    if (!response.ok) {
        throw new Error('Failed to create note');
    }

    const result = await response.json();
    return result;
}

export async function updateNote(id, title, content) {
    console.log(`updating note: id=${id}, title=${title}, content=${content}`)
    const token = getStoredToken();

    const response = await fetch(`${API_URL}/note/${id}`, {
        method: 'PATCH',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            title: title,
            content: content,
        }),
    });

    const result = await response.json();
    return result;
}

export async function deleteNote(id) {
    console.log(`delete note: ${id}`);
    const token = getStoredToken();

    const response = await fetch(`${API_URL}/note/${id}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-type': 'application/json'
        }
    });

    const result = await response.json();
    return result;
}

export async function makeSummary() {
    const token = getStoredToken();

    const data = await fetch(`${API_URL}/notes-summary`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`
        },
    });

    const result = await data.json();

    return result;
}