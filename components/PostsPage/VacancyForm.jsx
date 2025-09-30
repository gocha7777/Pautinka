import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AddProjectTags from './AddProjectTags';

const LEVELS = ['Intern', 'Junior', 'Middle', 'Senior', 'Team lead'];
const EXPERIENCES = ['Без опыта', '0-1 год', '1-3 года', '3-5 лет', 'более 7 лет'];

const VacancyForm = () => {
    /* ---------------- state ---------------- */
    const [title, setTitle] = useState('');
    const [level, setLevel] = useState('');
    const [experience, setExperience] = useState('');
    const [levelEnabled, setLevelEnabled] = useState(false);
    const [expEnabled, setExpEnabled] = useState(false);
    const [tasks, setTasks] = useState('');
    const [requirements, setRequirements] = useState('');
    const [conditions, setConditions] = useState('');
    const [tags, setTags] = useState([]);

    const navigate = useNavigate();

    /* -------------- helpers -------------- */
    const isValid =
        title.trim() &&
        tags.length > 0 &&
        (tasks.trim() || requirements.trim() || conditions.trim());

    const toggleLevelEnabled = () => {
        setLevelEnabled(prev => {
            if (prev) setLevel('');    // выключаем ➜ очистить
            return !prev;
        });
    };

    const toggleExpEnabled = () => {
        setExpEnabled(prev => {
            if (prev) setExperience('');
            return !prev;
        });
    };

    const selectLevel = l => {
        if (!levelEnabled) setLevelEnabled(true);
        setLevel(curr => (curr === l ? '' : l));      // повторный клик снимает выбор
    };

    const selectExperience = e => {
        if (!expEnabled) setExpEnabled(true);
        setExperience(curr => (curr === e ? '' : e));
    };

    const handleSave = () => {
        if (!isValid) {
            alert('Заполните название, добавьте теги и хотя бы одно описание');
            return;
        }

        const newVacancy = {
            title,
            level: levelEnabled ? level : '',
            experience: expEnabled ? experience : '',
            tags,
            tasks,
            requirements,
            conditions,
        };

        const existing = JSON.parse(localStorage.getItem('pendingVacancies')) || [];
        localStorage.setItem('pendingVacancies', JSON.stringify([...existing, newVacancy]));

        navigate(-1);          // назад к проекту
    };

    /* -------------- render -------------- */
    return (
        <div className="vacancy-form">
            <header className="vacancy-header">
                <button className="back-button" onClick={() => navigate(-1)}>←</button>
                <h1>Новая вакансия</h1>
            </header>

            {/* ---------- название ---------- */}
            <div className="form-group">
                <label>Название вакансии</label>
                <input
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Project manager"
                />
            </div>

            {/* ---------- уровень + опыт ---------- */}
            <div className="levels-experience">
                {/* ---- уровень ---- */}
                <div className="levels">
                    <label>
                        Добавить уровень
                        <div className="toggle-switch">
                            <input
                                type="checkbox"
                                id="toggle-level"
                                checked={levelEnabled}
                                onChange={toggleLevelEnabled}
                            />
                            <label htmlFor="toggle-level" />
                        </div>
                    </label>

                    <div className="options">
                        {LEVELS.map(l => (
                            <button
                                key={l}
                                className={`option ${level === l && levelEnabled ? 'active' : ''}`}
                                disabled={!levelEnabled}
                                onClick={() => selectLevel(l)}
                            >
                                {l}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ---- опыт ---- */}
                <div className="experience">
                    <label>
                        Опыт работы
                        <div className="toggle-switch">
                            <input
                                type="checkbox"
                                id="toggle-experience"
                                checked={expEnabled}
                                onChange={toggleExpEnabled}
                            />
                            <label htmlFor="toggle-experience" />
                        </div>
                    </label>

                    <div className="options">
                        {EXPERIENCES.map(e => (
                            <button
                                key={e}
                                className={`option ${experience === e && expEnabled ? 'active' : ''}`}
                                disabled={!expEnabled}
                                onClick={() => selectExperience(e)}
                            >
                                {e}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* ---------- теги ---------- */}
            <div className="form-group">
                <label>Добавить метку проекта</label>
                <AddProjectTags tags={tags} setTags={setTags} />
            </div>

            {/* ---------- текстовые блоки ---------- */}
            <div className="form-group">
                <label>Задачи</label>
                <textarea
                    placeholder="Начните вводить описание ..."
                    value={tasks}
                    onChange={e => setTasks(e.target.value)}
                />
            </div>
            <div className="form-group">
                <label>Требования</label>
                <textarea
                    placeholder="Начните вводить описание ..."
                    value={requirements}
                    onChange={e => setRequirements(e.target.value)}
                />
            </div>
            <div className="form-group">
                <label>Предлагаемые условия</label>
                <textarea
                    placeholder="Начните вводить описание ..."
                    value={conditions}
                    onChange={e => setConditions(e.target.value)}
                />
            </div>

            {/* ---------- сохранить ---------- */}
            <div className="submit-container">
                <button className="submit-button" onClick={handleSave}>
                    Опубликовать вакансию
                </button>
            </div>
        </div>
    );
};

export default VacancyForm;
