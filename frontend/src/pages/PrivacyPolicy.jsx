export default function PrivacyPolicy() {
    return (
        <main className="privacy-policy">
            <h1>Privacy policy</h1>
            <p className="privacy-policy__updated">Last updated: 1 January 2027</p>

            <p className="privacy-policy__notice">
                This is a non-commercial portfolio and learning project. I do not sell
                personal information or use it for advertising.
            </p>

            <section>
                <h2>Who runs this site?</h2>
                <p>
                    This site is run by an individual for learning and portfolio purposes.
                    For privacy questions, email{' '}
                    <a href="mailto:kontakt.ytq.pl@gmail.com">kontakt.ytq.pl@gmail.com</a>.
                </p>
            </section>

            <section>
                <h2>What information does the app store?</h2>
                <ul>
                    <li>Your email address and account-confirmation details.</li>
                    <li>Your password as a secure hash, not plain text.</li>
                    <li>The titles, contents and dates of your notes.</li>
                    <li>A sign-in token in your browser&apos;s local storage.</li>
                </ul>
                <p>
                    I use this information to provide the account, email confirmation and
                    note features you request. The legal basis is providing that service
                    (GDPR Article 6(1)(b)).
                </p>
            </section>

            <section>
                <h2>AI summaries and other services</h2>
                <p>
                    If you ask for an AI summary, the app sends Anthropic your note titles
                    and the number of notes. It does not send note contents. Avoid putting
                    anything in a note title that you do not want sent to Anthropic.
                </p>
                <p>
                    The app database is located in Poland. Mailgun delivers account
                    confirmation and email-change messages. Anthropic generates summaries
                    when you request them. I send information to these services only when
                    needed for those features and do not share it for marketing.
                </p>
            </section>

            <section>
                <h2>How long is information kept?</h2>
                <p>
                    Accounts other than test@ytq.pl and their notes are automatically
                    deleted once the account is more than one hour old. Cleanup runs
                    every 15 minutes, so deletion usually happens between one hour and
                    one hour and 15 minutes after registration. No backups are currently
                    made.
                </p>
            </section>

            <section>
                <h2>Your choices</h2>
                <p>
                    You can update your email or delete your account from My Account.
                    Email{' '}
                    <a href="mailto:kontakt.ytq.pl@gmail.com">kontakt.ytq.pl@gmail.com</a>{' '}
                    to ask to see, correct or delete your information, or to exercise your
                    other data-protection rights, such as restricting or objecting to
                    processing where applicable.
                </p>
                <p>
                    If you are in Poland, you can complain to the Personal Data Protection
                    Office (UODO) at{' '}
                    <a href="https://uodo.gov.pl/">uodo.gov.pl</a>.
                </p>
            </section>

            <section>
                <h2>Browser storage</h2>
                <p>
                    The sign-in token in local storage keeps you signed in. This project
                    does not use advertising or analytics tracking.
                </p>
            </section>
        </main>
    )
}
