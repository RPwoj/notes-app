import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { createNote } from '../api/note.js';
import Button from './Button.jsx';

export default function NoteFormCreate(props) {
    const { register, handleSubmit, reset } = useForm();
    const [errorMessage, setErrorMessage] = useState('');

    const onSubmit = async (data) => {
        setErrorMessage('');
        try {
            const response = await createNote(data);
            if (response.id) {
                props.setAddedNote(response.id)
            }
            reset();
        } catch (error) {
            setErrorMessage(error.message);
        }
    };

    return (
        <div className="note-form note-form--create">
            <form onSubmit={handleSubmit(onSubmit)}>
                <label htmlFor="title">Title</label>
                <input type="text" id="title" name="title" {...register('title', { required: 'Title is required' })} />
                <label htmlFor="content">Content</label>
                <textarea id="content" name="content" {...register('content', { required: 'Content is required' })}></textarea>
                <div className="error-message">
                    {errorMessage && <span>{errorMessage}</span>}
                </div>
                <Button type="submit" text="Create Note" />
            </form>
        </div>
    )
}