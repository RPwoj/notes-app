import { Link } from 'react-router-dom'
import { getStoredToken } from '../api/user.js'

export default function Home() {
    const loggedIn = Boolean(getStoredToken())

    return (
        <main className="home-page">
            <section className="home-page__intro" aria-labelledby="home-heading">
                <p className="home-page__eyebrow">A simple space for your important things</p>
                <h1 id="home-heading">Your notes, all in one place.</h1>
                <p className="home-page__description">
                    Save what matters, add notes and generate AI summaries.
                </p>
                <Link className="btn btn--blue home-page__action" to={loggedIn ? '/notes' : '/login'}>
                    {loggedIn ? 'Go to your notes' : 'Log in'}
                </Link>
            </section>
            <section className="home-page__notice" aria-labelledby="data-retention-heading">
                <h2 id="data-retention-heading">An educational project with temporary data</h2>
                <p>
                    Your account stays active for at least one hour. After that, your account
                    and notes are erased during the next cleanup scan, which runs every 15 minutes.
                </p>
                <p>
                    The protected testing account <strong>test@ytq.pl</strong> remains available.
                    Find its password in the{' '}
                    <a href="https://github.com/RPwoj/notes-app#readme" target="_blank" rel="noreferrer">
                        GitHub README
                    </a>.
                </p>
            </section>
        </main>
    );
}