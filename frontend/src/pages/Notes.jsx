import { useState, useEffect } from 'react'
import NotesList from '../components/NotesList.jsx'
import Button from '../components/Button.jsx'
import NoteFormCreate from '../components/NoteFormCreate.jsx'
import { getAllUserNotes, makeSummary } from '../api/note.js'

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [formVisible, setFormVisible] = useState(false);
  const [addedNote, setAddedNote] = useState(null);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    getAllUserNotes()
      .then((notes) => {
        setNotes(notes);
      })
      .catch((error) => {
        console.error('Error fetching notes:', error);
      });
  },[]);

  useEffect(() => {
    getAllUserNotes()
      .then((notes) => {
        console.log('Fetched notes:', notes);
        setNotes(notes);
      })
      .catch((error) => {
        console.error('Error fetching notes:', error);
      });
  },[addedNote]);

  const showSummary = async () => {
    const summaryData = await makeSummary();
    setSummary(summaryData.summary);
  }
  
  
  const showForm = () => setFormVisible((visible) => !visible);
  const formattedSummary = summary
    ? summary
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\r?\n/g, '<br />')
    : '';

  return (
    <main className="notes-page">
      <header className="notes-page__header">
        <div>
          <p className="notes-page__eyebrow">Your space</p>
          <h1>Notes</h1>
          <p className="notes-page__description">A calm place for everything on your mind.</p>
        </div>
        <span
          className="notes-page__count"
          aria-label={`${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`}
        >
          {notes.length} {notes.length === 1 ? 'note' : 'notes'}
        </span>
      </header>
      <div className="notes-summary">
        {formattedSummary && (
          <p
            className="notes-summary__text"
            dangerouslySetInnerHTML={{ __html: formattedSummary }}
          />
        )}
      </div>
      <Button text="ai summary" onclickfunction={showSummary} classes="btn--ai" />
      <Button
        onclickfunction={showForm}
        aria-expanded={formVisible}
        text={formVisible ? 'Hide note form' : 'Add note'}
        classes="btn--green"
      />
      <div
        className={`form-container${formVisible ? ' form-container--open' : ''}`}
        aria-hidden={!formVisible}
      >
        <NoteFormCreate setAddedNote={setAddedNote} />
      </div>
      <NotesList notes={notes} />
    </main>
  )
}
