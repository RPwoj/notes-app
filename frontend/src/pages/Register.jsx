import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { register as registerUser } from '../api/user'
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button.jsx';


export default function Register() {
    const { handleSubmit, register, formState: { errors } } = useForm();
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const navigate = useNavigate();
    const passwordPattern = /^(?=.*\p{L})(?=.*\p{N})(?=.*[\p{P}\p{S}]).+$/u;

    const checkPasswordsMatch = (value) => {
        const password = document.getElementById('password').value;
        return value === password || false;
    }

    const onSubmit = async (data) => {
        setErrorMessage('');
        setSuccessMessage('');

        try {
            const passwordsMatch = checkPasswordsMatch(data.repeatPassword);
            if (!passwordsMatch) {
                setErrorMessage('Passwords do not match');
                return;
            }

            const response = await registerUser(data.email, data.password, data.website);
            setSuccessMessage(response.message);
        } catch (error) {
            setErrorMessage(error.message);
            return;
        }
    };

    return (
        <div className="register-container">
            {successMessage ? (
                <div className="success-message">
                    <p>{successMessage}</p>
                    <p>check your email for confirmation</p>
                    <Button onclickfunction={() => navigate('/login')} text="Go to Login" />
                </div>
            ) : (
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="honeypot-field" aria-hidden="true">
                    <label htmlFor="website">Website</label>
                    <input
                        type="text"
                        id="website"
                        tabIndex={-1}
                        autoComplete="off"
                        {...register('website')}
                    />
                </div>
                <p className="registration-notice">
                    Accounts other than <strong>test@ytq.pl</strong> and their notes are
                    automatically deleted once the account is more than one hour old.
                    Cleanup runs every 15 minutes, so deletion may happen shortly after
                    the one-hour mark.
                </p>
                <label htmlFor="email">email</label>
                <input type="email" id="email" name="email" {...register('email', { required: 'Email is required' })} />
                <label htmlFor="password">password</label>
                <input
                    type="password"
                    id="password"
                    name="password"
                    {...register('password', {
                        required: 'Password is required',
                        minLength: { value: 8, message: 'Password must be at least 8 characters' },
                        maxLength: { value: 128, message: 'Password must be no more than 128 characters' },
                        pattern: {
                            value: passwordPattern,
                            message: 'Password must contain a letter, a number, and a special character.',
                        },
                    })}
                />
                <label htmlFor="repeatPassword">repeat password</label>
                <input type="password" id="repeatPassword" name="repeatPassword" {...register('repeatPassword', { required: 'Please repeat your password' })} />
                <div className="policy-consent">
                    <label htmlFor="acceptPolicy">
                        <input
                            type="checkbox"
                            id="acceptPolicy"
                            {...register('acceptPolicy', { required: 'You must accept the privacy policy' })}
                        />
                        I agree to the <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.
                    </label>
                    {errors.acceptPolicy && <span className="error">{errors.acceptPolicy.message}</span>}
                </div>
                <div className="messages">
                    {errors.email && <span className="error">{errors.email.message}</span>}
                    {errors.password && <span className="error">{errors.password.message}</span>}
                    {errors.repeatPassword && <span className="error">{errors.repeatPassword.message}</span>}
                    {errors.repeatPassword && errors.repeatPassword.type === 'validate' && <span className="error">{checkPasswordsMatch(document.getElementById('repeatPassword').value)}</span>}
                    {errorMessage && <span className="error">{errorMessage}</span>}
                    {successMessage && <span className="success">{successMessage}</span>}
                </div>
                <Button type="submit" classes="btn--green" text="Submit" />
            </form>
            )}
        </div>
    );
}