import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock } from 'lucide-react';
import { signInWithPopup } from 'firebase/auth';
import AuthLayout from '../components/AuthLayout';
import { auth, googleProvider } from '../firebaseConfig';
import { loginUser, upsertGoogleUser } from '../services/firestoreDatabase';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const user = await loginUser({ identifier: username, password });
            localStorage.setItem('user', JSON.stringify(user));
            navigate('/dashboard');
        } catch (err) {
            setError(err?.message || 'Failed to sign in. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setError('');
        setSubmitting(true);
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const user = await upsertGoogleUser(result.user);
            localStorage.setItem('user', JSON.stringify(user));
            navigate('/dashboard');
        } catch (err) {
            setError(err?.message || 'Google sign-in failed. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title="Welcome Back!"
            subtitle="Count bananas. Beat the clock. Rule the board!"
        >
            <form onSubmit={handleLogin}>
                <div className="auth-input-group">
                    <User size={20} className="auth-input-icon" />
                    <input
                        type="text"
                        className="auth-input"
                        placeholder="Username or Email"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        disabled={submitting}
                        required
                    />
                </div>

                <div className="auth-input-group">
                    <Lock size={20} className="auth-input-icon" />
                    <input
                        type="password"
                        className="auth-input"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={submitting}
                        required
                    />
                </div>

                <div className="auth-divider">OR</div>

                <button type="button" className="btn-google" disabled={submitting} onClick={handleGoogleSignIn}>
                    <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" width="20" height="20" />
                    Continue with Google
                </button>

                {error && <div className="auth-error">{error}</div>}

                <button type="submit" className="btn-orange" disabled={submitting}>
                    {submitting ? 'Signing in...' : '🍌 Let\'s Play!'}
                </button>
            </form>

            <div className="auth-footer">
                Need help? <a href="#" className="auth-link">Recover account</a>
            </div>
        </AuthLayout>
    );
}
