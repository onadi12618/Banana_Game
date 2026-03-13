import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowLeft, Clock, Trophy, Zap } from 'lucide-react';
import '../dashboard.css';
import './DailyChallenge.css';
import Navbar from '../components/Navbar';

function getNextMidnight() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    return tomorrow;
}

function formatCountdown(ms) {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((ms % (1000 * 60)) / 1000);
    return `${hours}h ${minutes}m ${secs}s`;
}

export default function DailyChallenge() {
    const [countdown, setCountdown] = useState('');

    useEffect(() => {
        const update = () => {
            const now = new Date();
            const next = getNextMidnight();
            const ms = next - now;
            if (ms <= 0) {
                setCountdown('New challenge available!');
                return;
            }
            setCountdown(formatCountdown(ms));
        };
        update();
        const id = setInterval(update, 1000);
        return () => clearInterval(id);
    }, []);

    const today = new Date();
    const dateStr = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

    return (
        <div className="dash-wrapper">
            <Navbar />

            <div className="daily-page">
                <Link to="/dashboard" className="daily-back">
                    <ArrowLeft size={20} /> Back to Dashboard
                </Link>

                <header className="daily-header">
                    <div className="daily-date-badge">
                        <Calendar size={24} />
                        <span>{dateStr}</span>
                    </div>
                    <h1 className="daily-title">📅 Daily Challenge</h1>
                    <p className="daily-subtitle">One special puzzle. One day. Can you solve it?</p>
                </header>

                <section className="daily-card">
                    <h2 className="daily-card-title">Today&apos;s Challenge</h2>
                    <p className="daily-card-desc">
                        Each day you get one unique banana math puzzle. Solve it to earn bonus points and keep your daily streak going. Miss a day? No problem — a fresh challenge awaits tomorrow!
                    </p>
                    <div className="daily-features">
                        <div className="daily-feature">
                            <Zap size={20} />
                            <span>Unique puzzle every day</span>
                        </div>
                        <div className="daily-feature">
                            <Trophy size={20} />
                            <span>Bonus points for daily completion</span>
                        </div>
                        <div className="daily-feature">
                            <Clock size={20} />
                            <span>Resets at midnight</span>
                        </div>
                    </div>
                    <div className="daily-play-wrap">
                        <Link to="/game" className="daily-play-btn">
                            Play Today&apos;s Challenge
                        </Link>
                    </div>
                </section>

                <section className="daily-countdown">
                    <Clock size={20} />
                    <span>Next challenge in</span>
                    <strong className="daily-countdown-value">{countdown}</strong>
                </section>

                <section className="daily-how">
                    <h2 className="daily-section-title">How it works</h2>
                    <ol className="daily-steps">
                        <li>Come back each day to see your new challenge.</li>
                        <li>Solve the banana math puzzle before midnight.</li>
                        <li>Your score counts toward the daily leaderboard (coming soon).</li>
                    </ol>
                </section>
            </div>
        </div>
    );
}
