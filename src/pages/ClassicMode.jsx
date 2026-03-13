import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Banana, Heart, ArrowLeft, RefreshCw, Sparkles, HelpCircle, X } from 'lucide-react';
import './ClassicMode.css';
import { addLeaderboardScore, updateUserStats } from '../services/firestoreDatabase';

function decodeHtml(html) {
    const el = document.createElement('div');
    el.innerHTML = html;
    return el.textContent || el.innerText || '';
}

const OPENTRIVIA_URL = 'https://opentdb.com/api.php?amount=1';

export default function ClassicMode() {
    const navigate = useNavigate();
    const [question, setQuestion] = useState(null);
    const [solution, setSolution] = useState(null);
    const [loading, setLoading] = useState(true);
    const [lives, setLives] = useState(3);
    const [score, setScore] = useState(0);
    const [inputValue, setInputValue] = useState('');
    const [feedback, setFeedback] = useState(null); // 'correct' | 'incorrect'
    const [gameOver, setGameOver] = useState(false);
    const [livesOverModalOpen, setLivesOverModalOpen] = useState(false);
    const [quizChallenge, setQuizChallenge] = useState(null); // { question, correct_answer, all_answers, type }
    const [quizLoading, setQuizLoading] = useState(false);
    const [quizSelected, setQuizSelected] = useState(null);
    const [quizSubmitted, setQuizSubmitted] = useState(false);
    const [scorePersisted, setScorePersisted] = useState(false);

    // Fetch a new question from the Banana API
    const fetchQuestion = async () => {
        setLoading(true);
        try {
            const res = await fetch('https://marcconrad.com/uob/banana/api.php');
            const data = await res.json();
            setQuestion(data.question);
            setSolution(data.solution);
            setInputValue('');
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuestion();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (gameOver) return;

        const numAnswer = parseInt(inputValue, 10);

        if (numAnswer === solution) {
            // Correct answer
            setScore(s => s + 10);
            setFeedback('correct');
            // Reset/restore a life if below 3
            if (lives < 3) {
                setLives(l => l + 1);
            }
            setTimeout(() => {
                setFeedback(null);
                fetchQuestion();
            }, 1500);
        } else {
            // Incorrect answer
            setFeedback('incorrect');
            setLives(l => l - 1);
            if (lives - 1 <= 0) {
                setLivesOverModalOpen(true);
            } else {
                setTimeout(() => {
                    setFeedback(null);
                    fetchQuestion();
                }, 1500);
            }
        }
    };

    const persistScore = () => {
        if (scorePersisted) return;
        setScorePersisted(true);

        const userStr = localStorage.getItem('user');
        if (!userStr) return;

        try {
            const userObj = JSON.parse(userStr);
            const userKey = userObj.userKey || userObj.username;

            if (userKey) {
                // Determine streak correctly based on score (10 pts = 1 correct)
                const streak = score / 10;

                // Use the new updateUserStats function we created
                updateUserStats(userKey, {
                    score: score,
                    incrementGamesPlayed: true,
                    bestStreak: streak,
                    timePlayedMinutes: 1 // rough estimation for a classic run
                }).catch(err => console.error("Failed to update user stats:", err));

                if (score > 0 && userObj.username) {
                    addLeaderboardScore({
                        username: userObj.username,
                        score,
                        mode: 'classic',
                    }).catch((err) => console.error('Failed to save leaderboard score:', err));
                }
            }
        } catch (err) {
            console.error('Failed to persist score locally:', err);
        }
    };

    const giveUp = () => {
        persistScore();
        setLivesOverModalOpen(false);
        setGameOver(true);
        setQuizChallenge(null);
        setQuizSelected(null);
        setQuizSubmitted(false);
    };

    const fetchQuizQuestion = async () => {
        setQuizLoading(true);
        setQuizChallenge(null);
        setQuizSelected(null);
        setQuizSubmitted(false);
        try {
            const res = await fetch(OPENTRIVIA_URL);
            const data = await res.json();
            if (data.response_code === 0 && data.results?.[0]) {
                const r = data.results[0];
                const correct = decodeHtml(r.correct_answer);
                const incorrect = (r.incorrect_answers || []).map((a) => decodeHtml(a));
                const all = [correct, ...incorrect].sort(() => Math.random() - 0.5);
                setQuizChallenge({
                    question: decodeHtml(r.question),
                    correct_answer: correct,
                    all_answers: all,
                    type: r.type,
                });
            }
        } catch (err) {
            console.error(err);
        }
        setQuizLoading(false);
    };

    const handleQuizAnswer = (answer) => {
        if (quizSubmitted || !quizChallenge) return;
        setQuizSelected(answer);
        setQuizSubmitted(true);
        if (answer === quizChallenge.correct_answer) {
            setLives(1);
            setTimeout(() => {
                setLivesOverModalOpen(false);
                setQuizChallenge(null);
                setQuizSelected(null);
                setQuizSubmitted(false);
                setFeedback(null);
                fetchQuestion();
            }, 1200);
        } else {
            persistScore();
            setTimeout(() => {
                setLivesOverModalOpen(false);
                setGameOver(true);
                setQuizChallenge(null);
                setQuizSelected(null);
                setQuizSubmitted(false);
            }, 1200);
        }
    };

    const closeLivesOverModal = () => {
        giveUp();
    };

    const restartGame = () => {
        setLives(3);
        setScore(0);
        setGameOver(false);
        setFeedback(null);
        setLivesOverModalOpen(false);
        setQuizChallenge(null);
        setScorePersisted(false);
        fetchQuestion();
    };

    return (
        <div className="app-container">
            <AnimatePresence>
                {livesOverModalOpen && (
                    <motion.div
                        className="lives-over-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => !quizChallenge && closeLivesOverModal()}
                    >
                        <motion.div
                            className="lives-over-modal"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                type="button"
                                className="lives-over-close"
                                aria-label="Close"
                                onClick={closeLivesOverModal}
                            >
                                <X size={20} />
                            </button>
                            {!quizChallenge ? (
                                <>
                                    <div className="lives-over-icon">❤️</div>
                                    <h2 className="lives-over-title">Hearts are empty!</h2>
                                    <p className="lives-over-text">
                                        Give up and save your score, or take the <strong>Quiz Challenge</strong> — answer one trivia question correctly to earn a heart back and keep playing.
                                    </p>
                                    <div className="lives-over-actions">
                                        <button type="button" className="lives-over-btn give-up" onClick={giveUp}>
                                            Give up
                                        </button>
                                        <button
                                            type="button"
                                            className="lives-over-btn quiz-challenge"
                                            onClick={fetchQuizQuestion}
                                            disabled={quizLoading}
                                        >
                                            {quizLoading ? (
                                                <>Loading…</>
                                            ) : (
                                                <>
                                                    <HelpCircle size={18} /> Quiz Challenge
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <h2 className="lives-over-title">Quiz Challenge</h2>
                                    <p className="lives-over-quiz-question">{quizChallenge.question}</p>
                                    <div className="lives-over-quiz-answers">
                                        {quizChallenge.all_answers.map((answer) => {
                                            const isCorrect = answer === quizChallenge.correct_answer;
                                            const isChosen = quizSelected === answer;
                                            let state = '';
                                            if (quizSubmitted) {
                                                if (isCorrect) state = 'correct';
                                                else if (isChosen) state = 'wrong';
                                            }
                                            return (
                                                <button
                                                    key={answer}
                                                    type="button"
                                                    className={`lives-over-quiz-btn ${state}`}
                                                    onClick={() => handleQuizAnswer(answer)}
                                                    disabled={quizSubmitted}
                                                >
                                                    {answer}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {quizSubmitted && (
                                        <p className={`lives-over-quiz-result ${quizSelected === quizChallenge.correct_answer ? 'correct' : 'wrong'}`}>
                                            {quizSelected === quizChallenge.correct_answer ? '✓ Correct! You earned a heart back.' : '✗ Wrong. Game over.'}
                                        </p>
                                    )}
                                </>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="classic-wrapper">
                <nav className="classic-topbar">
                    <div className="classic-topbar-left">
                        <button
                            onClick={(e) => { e.preventDefault(); persistScore(); navigate('/dashboard'); }}
                            className="logo"
                            style={{ fontSize: '1.1rem', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', color: 'inherit', padding: 0 }}
                        >
                            <ArrowLeft size={20} /> Dashboard
                        </button>
                        <div className="classic-topbar-title">
                            <div className="classic-topbar-heading">
                                Classic Mode
                                <Sparkles size={18} />
                            </div>
                            <span className="classic-topbar-sub">Endless banana puzzles. Each streak gets sweeter.</span>
                        </div>
                    </div>
                </nav>

                <div className="classic-main">
                    <div className="main-content" style={{ padding: 0 }}>
                        <motion.div
                            className="card classic-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div className="classic-card-inner">
                                {!gameOver && (
                                    <div className="classic-card-stats">
                                        <div className="classic-card-score">
                                            <span className="classic-card-score-label">Score</span>
                                            <span className="classic-card-score-value">{score}</span>
                                            <span className="classic-card-score-hint">1 correct = 10 pts</span>
                                        </div>
                                        <div className="classic-card-lives">
                                            <span className="classic-card-lives-label">Lives</span>
                                            <div className="classic-card-hearts">
                                                {[1, 2, 3].map((val) => (
                                                    <Heart
                                                        key={val}
                                                        size={22}
                                                        className={val > lives ? 'life-lost' : ''}
                                                        fill={val <= lives ? 'currentColor' : 'none'}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {gameOver ? (
                                    <div className="text-center">
                                        <h1 className="title" style={{ color: '#dc2626', textShadow: 'none' }}>Game Over!</h1>
                                        <p className="subtitle" style={{ color: 'var(--text-light)' }}>You scored {score} points</p>

                                        <div className="flex-row" style={{ justifyContent: 'center', marginTop: '2rem' }}>
                                            <button onClick={restartGame} className="btn-primary" style={{ width: 'auto' }}>
                                                <RefreshCw size={20} /> Play Again
                                            </button>
                                            <button onClick={() => navigate('/dashboard')} className="btn-secondary" style={{ width: 'auto' }}>
                                                Go to Dashboard
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        {loading ? (
                                            <div style={{ height: '250px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <motion.div
                                                    animate={{ rotate: 360 }}
                                                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                                                >
                                                    <Banana size={56} color="#facc15" />
                                                </motion.div>
                                            </div>
                                        ) : (
                                            <AnimatePresence mode="wait">
                                                <motion.div
                                                    key={question}
                                                    initial={{ opacity: 0, scale: 0.9 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 1.05 }}
                                                >
                                                    <div className="game-image-container">
                                                        {question && <img src={question} alt="Math Puzzle" className="game-image" />}
                                                    </div>
                                                </motion.div>
                                            </AnimatePresence>
                                        )}

                                        <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
                                            <div className="form-group text-center">
                                                <label className="form-label" style={{ fontSize: '1.15rem' }}>Enter the missing number:</label>
                                                <input
                                                    type="number"
                                                    className={`input-field ${feedback === 'correct' ? 'border-green' : feedback === 'incorrect' ? 'border-red shake' : ''}`}
                                                    style={{
                                                        fontSize: '2rem',
                                                        textAlign: 'center',
                                                        padding: '1rem',
                                                        borderColor: feedback === 'correct' ? '#22c55e' : feedback === 'incorrect' ? '#ef4444' : undefined,
                                                        borderWidth: '4px',
                                                        color: feedback === 'correct' ? '#22c55e' : feedback === 'incorrect' ? '#ef4444' : 'inherit'
                                                    }}
                                                    value={inputValue}
                                                    onChange={(e) => setInputValue(e.target.value)}
                                                    disabled={loading || feedback !== null}
                                                    autoFocus
                                                    required
                                                />
                                                <p className="classic-input-caption">Type your answer and press Enter or tap the yellow button.</p>
                                            </div>

                                            <AnimatePresence>
                                                {feedback && (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: -10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0 }}
                                                        className="text-center"
                                                        style={{
                                                            color: feedback === 'correct' ? '#16a34a' : '#dc2626',
                                                            fontWeight: 'bold',
                                                            fontSize: '1.15rem',
                                                            marginBottom: '1rem'
                                                        }}
                                                    >
                                                        {feedback === 'correct' ? 'Correct! +10 Points' : 'Oops! Incorrect answer.'}
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>

                                            <button
                                                type="submit"
                                                className="btn-primary"
                                                disabled={loading || feedback !== null || !inputValue}
                                            >
                                                Submit Answer
                                            </button>
                                        </form>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    </div>

                    <aside className="classic-sidebar">
                        <div className="classic-sidebar-card">
                            <h2 className="classic-sidebar-title">How to play</h2>
                            <ul className="classic-tip-list">
                                <li className="classic-tip-item">
                                    <span className="classic-tip-icon">🍌</span>
                                    <span>Look carefully at the equation and imagine what number the banana is hiding.</span>
                                </li>
                                <li className="classic-tip-item">
                                    <span className="classic-tip-icon">🧠</span>
                                    <span>Use basic operations first (×, ÷, +, -) to narrow down the answer.</span>
                                </li>
                                <li className="classic-tip-item">
                                    <span className="classic-tip-icon">🔥</span>
                                    <span>Each correct answer restores a life if you&apos;re below 3.</span>
                                </li>
                            </ul>
                        </div>

                        <div className="classic-sidebar-card">
                            <h2 className="classic-sidebar-title">Number pad</h2>
                            <p className="classic-banner">
                                Quick suggestions to try if you&apos;re stuck — they won&apos;t auto-fill, but they may spark an idea.
                            </p>
                            <div className="classic-keyboard">
                                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                                    <div key={n} className="classic-key">
                                        {n}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="classic-sidebar-card">
                            <h2 className="classic-sidebar-title">Session tips</h2>
                            <p className="classic-banner">
                                <strong>Pro tip:</strong> take a breath between questions so you don&apos;t rush and lose lives quickly.
                            </p>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}
