import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock, Mail } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { createUserAccount } from '../services/firestoreDatabase';

export default function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const user = await createUserAccount({ username, email, password });
            localStorage.setItem('user', JSON.stringify(user));
            navigate('/dashboard');
        } catch (err) {
            setError(err?.message || 'Failed to register. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title="Join the Quiz!"
            subtitle="Create an account. Save your stats. Compete!"
        >
            <form onSubmit={handleRegister}>
                <div className="auth-input-group">
                    <User size={20} className="auth-input-icon" />
                    <input
                        type="text"
                        className="auth-input"
                        placeholder="Choose a username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        disabled={submitting}
                        required
                    />
                </div>

                <div className="auth-input-group">
                    <Mail size={20} className="auth-input-icon" />
                    <input
                        type="email"
                        className="auth-input"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={submitting}
                        required
                    />
                </div>

                <div className="auth-input-group">
                    <Lock size={20} className="auth-input-icon" />
                    <input
                        type="password"
                        className="auth-input"
                        placeholder="Create a password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={submitting}
                        required
                    />
                </div>

                {error && <div className="auth-error">{error}</div>}

                <button type="submit" className="btn-orange" disabled={submitting}>
                    {submitting ? 'Creating account...' : '🦍 Claim Account!'}
                </button>
            </form>

            <div className="auth-footer">
                Already registered? <a href="/login" className="auth-link">Sign In</a>
            </div>
        </AuthLayout>
    );
}
