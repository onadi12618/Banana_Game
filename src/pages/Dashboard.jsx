import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import '../dashboard.css';
import Navbar from '../components/Navbar';

export default function Dashboard() {
    const user = JSON.parse(localStorage.getItem('user')) || { username: 'Player', highscore: 0 };
    const clicks = 0; // Or fetch from stats state

    return (
        <div className="dash-wrapper">
            <Navbar />

            <div className="dash-hero-text">
                <h2 className="dash-hero-greeting">Welcome, {user.username}!</h2>
                <p className="dash-hero-desc">Ready to peel away the mysteries of math? Provide the correct number hidden behind the banana, save lives, and climb the leaderboard!</p>
            </div>

            <div className="dash-content">
                <div className="dash-cards-grid">
                    <Link to="/game" className="dash-card">
                        <div className="dash-card-icon">🧮</div>
                        <div className="dash-card-title">Classic Mode</div>
                        <div className="dash-card-desc">Solve endless banana math puzzles</div>
                    </Link>

                    <Link to="/daily" className="dash-card">
                        <div className="dash-card-icon">📅</div>
                        <div className="dash-card-title">Daily Challenge</div>
                        <div className="dash-card-desc">One special puzzle per day</div>
                    </Link>

                    <Link to="/profile" className="dash-card">
                        <div className="dash-card-icon">👤</div>
                        <div className="dash-card-title">Profile</div>
                        <div className="dash-card-desc">View your stats & achievements</div>
                    </Link>

                    <Link to="/leaderboard" className="dash-card">
                        <div className="dash-card-icon">🏆</div>
                        <div className="dash-card-title">Leaderboard</div>
                        <div className="dash-card-desc">See top players</div>
                    </Link>

                    <Link to="/settings" className="dash-card">
                        <div className="dash-card-icon">⚙️</div>
                        <div className="dash-card-title">Settings</div>
                        <div className="dash-card-desc">Customize your experience</div>
                    </Link>
                </div>

                <div className="dash-sidebar">
                    <div className="dash-sidebar-section">
                        <h2 className="dash-sidebar-title">How to Play</h2>
                        <ul className="dash-list">
                            <li className="dash-list-item">
                                <span className="dash-number">1</span>
                                <span>Solve the math equation where a banana hides a number</span>
                            </li>
                            <li className="dash-list-item">
                                <span className="dash-number">2</span>
                                <span>Guess how many bananas are hidden in the equation</span>
                            </li>
                            <li className="dash-list-item">
                                <span className="dash-number">3</span>
                                <span>Earn points and climb the leaderboard!</span>
                            </li>
                        </ul>
                    </div>

                    <div className="dash-sidebar-section">
                        <h2 className="dash-sidebar-title">Quick Tips</h2>
                        <ul className="dash-list">
                            <li className="dash-list-item">
                                <span className="dash-icon-bullet">🎯</span>
                                <span>Use hints wisely (-3 points)</span>
                            </li>
                            <li className="dash-list-item">
                                <span className="dash-icon-bullet">🔥</span>
                                <span>Maintain streaks for combos</span>
                            </li>
                            <li className="dash-list-item">
                                <span className="dash-icon-bullet">🏅</span>
                                <span>Play daily for bonus points</span>
                            </li>
                        </ul>
                    </div>

                    <div className="dash-sidebar-section">
                        <h2 className="dash-sidebar-title">Top Clicks</h2>
                        <div className="dash-leaderboard-item">
                            <span>🥇 {user.username}</span>
                            <strong style={{ color: 'var(--yellow-700)' }}>8</strong>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
