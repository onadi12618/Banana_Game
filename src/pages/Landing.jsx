import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Banana, ArrowRight } from 'lucide-react';
import './Landing.css';

export default function Landing() {
    return (
        <div className="landing-page main-content" style={{ flexDirection: 'column', padding: '2rem' }}>
                <motion.div
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    style={{ textAlign: 'center', marginBottom: '3rem' }}
                >
                    <motion.div
                        animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3 }}
                        style={{ display: 'inline-block', marginBottom: '1rem' }}
                    >
                        <Banana size={80} color="var(--yellow-600)" />
                    </motion.div>

                    <h1 className="title" style={{ fontSize: '4rem', textShadow: '2px 2px 0 var(--yellow-400)' }}>
                        Welcome to Banana Quiz
                    </h1>
                    <p className="subtitle landing-subtitle" style={{ fontSize: '1.5rem', marginTop: '1rem', maxWidth: '600px', margin: '1rem auto' }}>
                        The ultimate math riddle game where every correct guess saves a life! Are you ready to go bananas?
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="card landing-card"
                    style={{ textAlign: 'center', maxWidth: '400px' }}
                >
                    <h2 className="landing-card-title" style={{ fontFamily: '"DynaPuff", cursive', fontSize: '2rem', marginBottom: '1rem' }}>
                        Ready to play?
                    </h2>
                    <p className="landing-card-desc" style={{ marginBottom: '2rem' }}>
                        Join thousands of players in testing your mental math skills!
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <Link to="/login" className="btn-primary" style={{ fontSize: '1.25rem', padding: '1rem' }}>
                            Login to Start <ArrowRight size={20} />
                        </Link>
                        <Link to="/register" className="btn-secondary" style={{ fontSize: '1.1rem' }}>
                            Create New Account
                        </Link>
                </div>
            </motion.div>
        </div>
    );
}
