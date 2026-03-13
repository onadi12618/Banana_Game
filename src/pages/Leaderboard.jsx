import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, ArrowLeft, Medal } from 'lucide-react';
import { getTopScores } from '../services/firestoreDatabase';

export default function Leaderboard() {
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadLeaderboard = async () => {
            try {
                const remoteScores = await getTopScores({ mode: 'classic', top: 20 });
                const normalized = remoteScores
                    .filter((entry) => entry.username && typeof entry.score === 'number')
                    .map((entry) => ({
                        username: entry.username,
                        score: entry.score,
                    }));

                const userStr = localStorage.getItem('user');
                if (userStr) {
                    try {
                        const localUser = JSON.parse(userStr);
                        if (localUser.username && (localUser.highscore || 0) > 0) {
                            normalized.push({
                                username: localUser.username,
                                score: localUser.highscore,
                            });
                        }
                    } catch {
                        // Ignore malformed local user data and continue rendering remote scores.
                    }
                }

                const bestByUser = new Map();
                normalized.forEach((entry) => {
                    const prev = bestByUser.get(entry.username);
                    if (!prev || entry.score > prev.score) {
                        bestByUser.set(entry.username, entry);
                    }
                });

                const ranked = [...bestByUser.values()]
                    .sort((a, b) => b.score - a.score)
                    .slice(0, 10)
                    .map((item, i) => ({ ...item, rank: i + 1 }));

                setLeaderboard(ranked);
            } catch (err) {
                console.error('Failed to load Firestore leaderboard:', err);
                setLeaderboard([]);
            } finally {
                setLoading(false);
            }
        };

        loadLeaderboard();
    }, []);

    return (
        <div className="app-container">
            <nav className="navbar" style={{ padding: '0.75rem 1.5rem' }}>
                <Link to="/dashboard" className="logo" style={{ fontSize: '1.25rem' }}>
                    <ArrowLeft size={24} /> Dashboard
                </Link>
            </nav>

            <div className="main-content" style={{ padding: '0' }}>
                <motion.div
                    className="card card-wide"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="header">
                        <Trophy size={64} className="metric-icon" style={{ background: 'transparent' }} />
                        <h1 className="title">Wall of Fame</h1>
                        <p className="subtitle">Top Banana Quiz Players</p>
                    </div>

                    <table className="leaderboard-table">
                        <thead>
                            <tr>
                                <th style={{ width: '15%' }}>Rank</th>
                                <th style={{ width: '55%' }}>Player</th>
                                <th style={{ width: '30%', textAlign: 'right' }}>Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr>
                                    <td colSpan={3} style={{ textAlign: 'center', padding: '1.25rem' }}>
                                        Loading leaderboard...
                                    </td>
                                </tr>
                            )}
                            {!loading && leaderboard.length === 0 && (
                                <tr>
                                    <td colSpan={3} style={{ textAlign: 'center', padding: '1.25rem' }}>
                                        No scores yet. Play a game to appear here!
                                    </td>
                                </tr>
                            )}
                            {leaderboard.map((entry) => (
                                <motion.tr
                                    key={`${entry.username}-${entry.rank}`}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: entry.rank * 0.1 }}
                                >
                                    <td style={{ textAlign: 'center' }}>
                                        {entry.rank === 1 && <Medal color="#ca8a04" />}
                                        {entry.rank === 2 && <Medal color="#94a3b8" />}
                                        {entry.rank === 3 && <Medal color="#b45309" />}
                                        {entry.rank > 3 && <strong>#{entry.rank}</strong>}
                                    </td>
                                    <td style={{ fontSize: '1.1rem', fontWeight: entry.rank <= 3 ? 'bold' : 'normal' }}>
                                        {entry.username}
                                    </td>
                                    <td style={{ textAlign: 'right', fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--text-dark)' }}>
                                        {entry.score}
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </motion.div>
            </div>
        </div>
    );
}
