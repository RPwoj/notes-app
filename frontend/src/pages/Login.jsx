import { useForm } from 'react-hook-form'
import { login as loginUser } from '../api/user.js'
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../components/Button.jsx';

export default function Login() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [accountConfirmed] = useState(() => searchParams.get('confirmed') === '1');
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm();

    const [loginError, setLoginError] = useState(null);

    useEffect(() => {
        if (searchParams.get('confirmed') === '1') {
            const params = new URLSearchParams(searchParams);
            params.delete('confirmed');
            setSearchParams(params, { replace: true });
        }
    }, [searchParams, setSearchParams]);

    const onSubmit = async (data) => {
        try {
            await loginUser(data.email, data.password, data.website);
            window.location.assign('/notes');
        } catch {
            setLoginError('wrong email or password');
        }
    };

    return (
        <div className="login-container">
            <div className="login-form">
                <h2>Login</h2>
                {accountConfirmed && (
                    <p className="confirmation-message" role="status">
                        Congratulations! Your account has been confirmed. You can log in now.
                    </p>
                )}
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
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            {...register('email', { required: 'Email is required' })}
                        />
                        {errors.email && <span className="error">{errors.email.message}</span>}
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            {...register('password', { required: 'Password is required' })}
                        />
                        {errors.password && <span className="error">{errors.password.message}</span>}
                    </div>
                    <Button type="submit" classes="btn--blue" text="Login" />
                    <div className="error-message">
                        {loginError && <span>{loginError}</span>}
                    </div>
                </form>
            </div>
        </div>
    );
}