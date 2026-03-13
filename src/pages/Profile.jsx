import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, ArrowLeft, Trophy, Gamepad2, Clock, Award, Target, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import './Profile.css';
import { getUserProfile } from '../services/firestoreDatabase';

const getTitle = (highscore) => {
    if (highscore >= 500) return 'Banana Legend';
    if (highscore >= 200) return 'Banana Master';
    if (highscore >= 100) return 'Banana Pro';
    if (highscore >= 50) return 'Banana Enthusiast';
    return 'Banana Novice';
};

const achievements = [
    { id: 'first_play', label: 'First Steps', icon: '🎯', requirement: 'Play your first game', minGames: 1 },
    { id: 'ten_games', label: 'Getting Warm', icon: '🔥', requirement: 'Play 10 games', minGames: 10 },
    { id: 'fifty_score', label: 'Half Century', icon: '🍌', requirement: 'Score 50+ in a game', minScore: 50 },
    { id: 'hundred_score', label: 'Century', icon: '🏆', requirement: 'Score 100+ in a game', minScore: 100 },
    { id: 'streak_3', label: 'On Fire', icon: '⚡', requirement: '3 correct in a row', minStreak: 3 },
];

export default function Profile() {
    const [user, setUser] = useState({ username: 'Player', highscore: 0, gamesPlayed: 0, totalTimeMinutes: 0, bestStreak: 0 });

    useEffect(() => {
        let active = true;
        try {
            const saved = localStorage.getItem('user');
            if (saved) {
                const parsed = JSON.parse(saved);
                const localUser = {
                    userKey: parsed.userKey || parsed.username || 'Player',
                    username: parsed.username || 'Player',
                    highscore: parsed.highscore ?? 0,
                    gamesPlayed: parsed.gamesPlayed ?? 0,
                    totalTimeMinutes: parsed.totalTimeMinutes ?? 0,
                    bestStreak: parsed.bestStreak ?? 0,
                };
                setUser(localUser);

                if (localUser.userKey && localUser.userKey !== 'Player') {
                    getUserProfile(localUser.userKey)
                        .then((remoteUser) => {
                            if (!active || !remoteUser) return;
                            const merged = { ...localUser, ...remoteUser };
                            setUser(merged);
                            localStorage.setItem('user', JSON.stringify(merged));
                        })
                        .catch((err) => console.error('Failed to load profile from Firestore:', err));
                }
            }
        } catch {
            setUser({ username: 'Player', highscore: 0, gamesPlayed: 0, totalTimeMinutes: 0, bestStreak: 0 });
        }
        return () => { active = false; };
    }, []);

    const title = getTitle(user.highscore);
    const totalTimeDisplay = user.totalTimeMinutes < 60
        ? `${user.totalTimeMinutes}m`
        : `${Math.floor(user.totalTimeMinutes / 60)}h ${user.totalTimeMinutes % 60}m`;

    const isUnlocked = (a) => {
        if (a.minGames && user.gamesPlayed >= a.minGames) return true;
        if (a.minScore && user.highscore >= a.minScore) return true;
        if (a.minStreak && user.bestStreak >= a.minStreak) return true;
        return false;
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { type: "spring", stiffness: 300, damping: 24 }
        }
    };

    return (
        <div className="profile-wrapper">
            <div className="profile-bg-effects">
                <div className="profile-bg-blob blob-1"></div>
                <div className="profile-bg-blob blob-2"></div>
                <div className="profile-bg-blob blob-3"></div>
            </div>

            <motion.div 
                className="profile-page"
                initial="hidden"
                animate="visible"
                variants={containerVariants}
            >
                <motion.div variants={itemVariants}>
                    <Link to="/dashboard" className="profile-back">
                        <ArrowLeft size={20} /> Back to Dashboard
                    </Link>
                </motion.div>

                <motion.div className="profile-glass-card" variants={itemVariants}>
                    <header className="profile-header">
                        <div className="profile-avatar-container">
                            <div className="profile-avatar-ring"></div>
                            <div className="profile-avatar">
                                <User size={48} strokeWidth={1.5} />
                            </div>
                        </div>
                        <h1 className="profile-username">{user.username}</h1>
                        <p className="profile-title">{title}</p>
                    </header>

                    <section className="profile-stats">
                        <div className="profile-stat-box">
                            <div className="profile-stat-icon-wrap"><Trophy size={24} className="stat-icon trophy" /></div>
                            <div className="profile-stat-info">
                                <span className="profile-stat-val">{user.highscore}</span>
                                <span className="profile-stat-lbl">High Score</span>
                            </div>
                        </div>
                        <div className="profile-stat-box">
                            <div className="profile-stat-icon-wrap"><Gamepad2 size={24} className="stat-icon gamepad" /></div>
                            <div className="profile-stat-info">
                                <span className="profile-stat-val">{user.gamesPlayed}</span>
                                <span className="profile-stat-lbl">Games Played</span>
                            </div>
                        </div>
                        <div className="profile-stat-box">
                            <div className="profile-stat-icon-wrap"><Clock size={24} className="stat-icon clock" /></div>
                            <div className="profile-stat-info">
                                <span className="profile-stat-val">{totalTimeDisplay}</span>
                                <span className="profile-stat-lbl">Time Played</span>
                            </div>
                        </div>
                        <div className="profile-stat-box">
                            <div className="profile-stat-icon-wrap"><Zap size={24} className="stat-icon zap" /></div>
                            <div className="profile-stat-info">
                                <span className="profile-stat-val">{user.bestStreak}</span>
                                <span className="profile-stat-lbl">Best Streak</span>
                            </div>
                        </div>
                    </section>

                    <section className="profile-achievements">
                        <h2 className="profile-section-title">
                            <Award size={22} color="#f59e0b" /> Achievements
                        </h2>
                        <div className="profile-badges">
                            {achievements.map((a) => (
                                <motion.div
                                    key={a.id}
                                    className={`profile-badge ${isUnlocked(a) ? 'unlocked' : 'locked'}`}
                                    title={a.requirement}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <div className="badge-glow"></div>
                                    <span className="profile-badge-icon">{a.icon}</span>
                                    <span className="profile-badge-label">{a.label}</span>
                                </motion.div>
                            ))}
                        </div>
                    </section>

                    <section className="profile-actions">
                        <Link to="/game" className="profile-btn profile-btn-primary">
                            <Target size={20} /> Play Now
                        </Link>
                        <Link to="/leaderboard" className="profile-btn profile-btn-secondary">
                            View Leaderboard
                        </Link>
                    </section>
                </motion.div>
            </motion.div>
        </div>
    );
}

