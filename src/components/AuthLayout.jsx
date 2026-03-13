import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Banana } from 'lucide-react';
import '../auth.css';

const bananaData = [
    { id: 1, left: '10%', top: '20%', scale: 1.5, rotate: 15, delay: 0 },
    { id: 2, left: '85%', top: '15%', scale: 1.2, rotate: -20, delay: 0.5 },
    { id: 3, left: '25%', top: '75%', scale: 1.8, rotate: 45, delay: 1 },
    { id: 4, left: '75%', top: '80%', scale: 1.4, rotate: -30, delay: 1.5 },
    { id: 5, left: '50%', top: '8%', scale: 1, rotate: 10, delay: 0.2 },
    { id: 6, left: '5%', top: '50%', scale: 1.1, rotate: -45, delay: 0.8 },
    { id: 7, left: '90%', top: '55%', scale: 1.6, rotate: 25, delay: 1.2 },
    { id: 8, left: '45%', top: '90%', scale: 1.3, rotate: 5, delay: 0.7 },
];

function FloatingBananas() {
    return (
        <div className="floating-bananas">
            {bananaData.map((b) => (
                <div
                    key={b.id}
                    className="floating-banana"
                    style={{
                        left: b.left,
                        top: b.top,
                        '--banana-scale': b.scale,
                        '--banana-rotate': `${b.rotate}deg`,
                        '--banana-delay': `${b.delay}s`,
                        '--banana-duration': `${11 + (b.id % 4) * 2.2}s`,
                    }}
                >
                    <span>🍌</span>
                </div>
            ))}
        </div>
    );
}

export default function AuthLayout({ children, title, subtitle }) {
    const location = useLocation();
    const isLogin = location.pathname === '/login';

    return (
        <div className="auth-wrapper">
            <FloatingBananas />
            <div className="auth-tabs">
                <Link to="/login" className={`auth-tab ${isLogin ? 'active' : ''}`}>
                    🍌 Login
                </Link>
                <Link to="/register" className={`auth-tab ${!isLogin ? 'active' : ''}`}>
                    🦍 Sign Up
                </Link>
            </div>

            <motion.div
                className="auth-card-container"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div className="auth-header">
                    <Banana size={56} color="#451a03" fill="#facc15" strokeWidth={1.5} style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }} />
                    <h1>{title}</h1>
                    <p>{subtitle}</p>
                </div>
                <div className="auth-form-card">
                    {children}
                </div>
            </motion.div>
        </div>
    );
}
