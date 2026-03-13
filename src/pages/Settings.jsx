import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Volume2, Music, Bell, BellOff, Gamepad2, ArrowLeft, Moon, Sun } from 'lucide-react';
import '../dashboard.css';
import './Settings.css';
import Navbar from '../components/Navbar';
import { SETTINGS_KEY, applyTheme, saveTheme } from '../theme';

const defaultSettings = {
    soundEnabled: true,
    musicEnabled: true,
    musicVolume: 70,
    difficulty: 'medium', // easy | medium | hard
    notificationsEnabled: false,
    theme: 'light', // light | dark
};

export default function Settings() {
    const [settings, setSettings] = useState(() => {
        try {
            const saved = localStorage.getItem(SETTINGS_KEY);
            return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
        } catch {
            return defaultSettings;
        }
    });

    useEffect(() => {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    }, [settings]);

    useEffect(() => {
        const next = saveTheme(settings.theme);
        applyTheme(next);
    }, [settings.theme]);

    const update = (key, value) => setSettings((prev) => ({ ...prev, [key]: value }));

    return (
        <div className="dash-wrapper">
            <Navbar />

            <div className="settings-page">
                <div className="settings-header">
                    <Link to="/dashboard" className="settings-back">
                        <ArrowLeft size={20} /> Back to Dashboard
                    </Link>
                    <h1 className="settings-title">⚙️ Settings</h1>
                    <p className="settings-subtitle">Customize your Banana Quiz experience</p>
                </div>

                <div className="settings-sections">
                    <section className="settings-section">
                        <h2 className="settings-section-title">
                            {settings.theme === 'dark' ? <Moon size={22} /> : <Sun size={22} />}
                            Appearance
                        </h2>
                        <div className="settings-row">
                            <span className="settings-label">Theme</span>
                            <div className="settings-theme-options">
                                <button
                                    type="button"
                                    className={`settings-theme-option ${settings.theme === 'light' ? 'active' : ''}`}
                                    onClick={() => update('theme', 'light')}
                                >
                                    <Sun size={16} /> Light
                                </button>
                                <button
                                    type="button"
                                    className={`settings-theme-option ${settings.theme === 'dark' ? 'active' : ''}`}
                                    onClick={() => update('theme', 'dark')}
                                >
                                    <Moon size={16} /> Dark
                                </button>
                            </div>
                        </div>
                        <p className="settings-hint">Dark mode adds a neon glow while keeping text and boxes easy to read.</p>
                    </section>

                    <section className="settings-section">
                        <h2 className="settings-section-title">
                            <Volume2 size={22} /> Sound
                        </h2>
                        <div className="settings-row">
                            <span className="settings-label">Sound effects</span>
                            <button
                                type="button"
                                className={`settings-toggle ${settings.soundEnabled ? 'on' : ''}`}
                                onClick={() => update('soundEnabled', !settings.soundEnabled)}
                                aria-label={settings.soundEnabled ? 'Mute sounds' : 'Enable sounds'}
                            >
                                <span className="settings-toggle-knob" />
                            </button>
                        </div>
                        <div className="settings-row">
                            <span className="settings-label">Background music</span>
                            <button
                                type="button"
                                className={`settings-toggle ${settings.musicEnabled ? 'on' : ''}`}
                                onClick={() => update('musicEnabled', !settings.musicEnabled)}
                                aria-label={settings.musicEnabled ? 'Mute music' : 'Enable music'}
                            >
                                <span className="settings-toggle-knob" />
                            </button>
                        </div>
                        {settings.musicEnabled && (
                            <div className="settings-row settings-row-slider">
                                <span className="settings-label">Music volume</span>
                                <div className="settings-slider-wrap">
                                    <Music size={18} className="settings-slider-icon" />
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={settings.musicVolume}
                                        onChange={(e) => update('musicVolume', Number(e.target.value))}
                                        className="settings-slider"
                                    />
                                    <span className="settings-slider-value">{settings.musicVolume}%</span>
                                </div>
                            </div>
                        )}
                    </section>

                    <section className="settings-section">
                        <h2 className="settings-section-title">
                            <Gamepad2 size={22} /> Gameplay
                        </h2>
                        <div className="settings-row">
                            <span className="settings-label">Difficulty</span>
                            <div className="settings-options">
                                {['easy', 'medium', 'hard'].map((level) => (
                                    <button
                                        key={level}
                                        type="button"
                                        className={`settings-option ${settings.difficulty === level ? 'active' : ''}`}
                                        onClick={() => update('difficulty', level)}
                                    >
                                        {level.charAt(0).toUpperCase() + level.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>

                    <section className="settings-section">
                        <h2 className="settings-section-title">
                            {settings.notificationsEnabled ? <Bell size={22} /> : <BellOff size={22} />}
                            Notifications
                        </h2>
                        <div className="settings-row">
                            <span className="settings-label">Daily reminder</span>
                            <button
                                type="button"
                                className={`settings-toggle ${settings.notificationsEnabled ? 'on' : ''}`}
                                onClick={() => update('notificationsEnabled', !settings.notificationsEnabled)}
                                aria-label={settings.notificationsEnabled ? 'Disable notifications' : 'Enable notifications'}
                            >
                                <span className="settings-toggle-knob" />
                            </button>
                        </div>
                        <p className="settings-hint">Get a reminder to play your daily challenge (when available).</p>
                    </section>
                </div>
            </div>
        </div>
    );
}
