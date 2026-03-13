import { Link, useNavigate } from 'react-router-dom';
import { Banana } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import '../dashboard.css';

export default function Navbar() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const handleLogout = async () => {
        try {
            await signOut(auth);
        } catch (err) {
            console.error('Failed to sign out auth session:', err);
        }
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <nav className="dash-navbar">
            <Link to="/" className="dash-logo">
                <Banana size={32} color="#b45309" fill="#facc15" strokeWidth={1.5} /> Banana Quiz
            </Link>
            <div className="dash-nav-right">
                <button className="dash-help-btn">?</button>
                {user ? (
                    <div className="dash-user-container">
                        <div className="dash-user-info">
                            <span className="dash-username">{user.username}</span>
                            <span className="dash-clicks">{user.highscore ?? 0} pts</span>
                        </div>
                        <button onClick={handleLogout} className="dash-logout-btn">
                            Logout
                        </button>
                    </div>
                ) : (
                    <div className="dash-user-container">
                        <div className="dash-user-info">
                            <span className="dash-username">Guest</span>
                            <span className="dash-clicks">Not signed in</span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <Link to="/login" className="dash-logout-btn" style={{ textDecoration: 'none', textAlign: 'center' }}>
                                Login
                            </Link>
                            <Link to="/register" className="dash-logout-btn" style={{ textDecoration: 'none', textAlign: 'center', backgroundColor: '#f97316' }}>
                                Register
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}
