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
  const [summaryWarning, setSummaryWarning] = useState('');
  const [summaryVisible, setSummaryVisible] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);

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

  const toggleSummary = () => {
    if (summaryVisible) {
      setSummaryVisible(false);
    } else {
      setSummaryWarning('');
      setSummaryVisible(true);
      if (notes.length > 0 && !summary && !summaryLoading) {
        generateSummary();
      }
    }
  }

  const generateSummary = async () => {
    if (notes.length === 0) {
      return;
    }

    setSummaryWarning('');
    setSummaryLoading(true);
    try {
      const summaryData = await makeSummary();
      setSummary(summaryData.summary);
    } catch (error) {
      setSummaryWarning(error.message || 'Unable to generate an AI summary.');
    } finally {
      setSummaryLoading(false);
    }
  }
  
  
  const showForm = () => setFormVisible((visible) => !visible);

  return (
    <main className="notes-page">
      <header className="notes-page__header">
        <div>
          <h1>Your notes</h1>
          <p className="notes-page__description">Add notes and generate a summary.</p>
        </div>
        <span
          className="notes-page__count"
          aria-label={`${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`}
        >
          {notes.length} {notes.length === 1 ? 'note' : 'notes'}
        </span>
      </header>
      <div className="notes-page__actions">
        <Button
          text={summaryVisible ? 'Hide AI summary' : summary || summaryLoading ? 'View AI summary' : 'Summarize my notes'}
          onclickfunction={toggleSummary}
          classes="btn--ai"
          aria-expanded={summaryVisible}
          aria-controls="ai-summary-panel"
        />
        <Button
          onclickfunction={showForm}
          aria-expanded={formVisible}
          aria-controls="note-form-panel"
          text={formVisible ? 'Hide note form' : 'Add note'}
          classes="btn--green"
        />
      </div>
      <section
        id="ai-summary-panel"
        className={`summary-container${summaryVisible ? ' summary-container--open' : ''}`}
        aria-hidden={!summaryVisible}
        aria-labelledby="ai-summary-title"
      >
        <div className="notes-summary__panel">
          <div className="notes-summary__header">
            <h2 id="ai-summary-title">AI summary</h2>
            {summary && (
              <Button
                text={summaryLoading ? 'Generating...' : 'Regenerate'}
                onclickfunction={generateSummary}
                classes="btn--ai"
                disabled={summaryLoading}
              />
            )}
          </div>
          {notes.length === 0 ? (
            <div className="notes-summary__empty">
              <p>Add a note first to generate a summary.</p>
              <Button
                text="Add a note"
                onclickfunction={() => setFormVisible(true)}
                classes="btn--green"
              />
            </div>
          ) : (
            <>
              {summaryLoading && (
                <p className="notes-summary__status" role="status">Creating a summary of your notes...</p>
              )}
              {summaryWarning && (
                <div className="notes-summary__error">
                  <p className="notes-summary__warning" role="alert">{summaryWarning}</p>
                  <Button text="Try again" onclickfunction={generateSummary} classes="btn--ai" />
                </div>
              )}
              {summary && <p className="notes-summary__text">{summary}</p>}
            </>
          )}
        </div>
      </section>
      <div
        id="note-form-panel"
        className={`form-container${formVisible ? ' form-container--open' : ''}`}
        aria-hidden={!formVisible}
      >
        <NoteFormCreate setAddedNote={setAddedNote} />
      </div>
      <NotesList notes={notes} />
    </main>
  )
}
