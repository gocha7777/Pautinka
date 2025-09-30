/* -----------------------------------------------------------------
   src/pages/moderation/ModerationPage.jsx
   (путь поправьте под свою структуру, если нужен другой)
----------------------------------------------------------------- */
import React, { useState, useEffect } from 'react';
import ProfileService from '../../api/Services/ProfileService';
import s from '../../cssPages/ModerationPage.module.scss';
/**
 * Страница модерации профилей и проектов.
 */
const ModerationPage = () => {
    /* --------------------------- state --------------------------- */
    const [profiles, setProfiles] = useState([]);   // сгруппированные pending-профили
    const [projects, setProjects] = useState([]);   // проекты со статусом «на проверке»
    const [isLoading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [expandedProfiles, setExpProfiles] = useState({}); // раскрытие карточек
    const [expandedProjects, setExpProjects] = useState({});
    const [expandedFields, setExpFields] = useState({}); // «показать полностью»

    /* ------------------------- загрузка ------------------------- */
    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const [profileChanges, projectData] = await Promise.all([
                    ProfileService.getPendingProfileChanges(),   // изменения профилей
                    ProfileService.getProjectsForModeration()    // проекты
                ]);

                /* группируем изменения по telegramId */
                const grouped = Object.values(
                    profileChanges.reduce((acc, ch) => {
                        const key = ch.telegramId;
                        if (!acc[key]) {
                            acc[key] = {
                                telegramId: ch.telegramId,
                                id: ch.userId,       // нужен для ссылки
                                firstName: ch.firstName,
                                lastName: ch.lastName,
                                photo: ch.photo,
                                changes: []
                            };
                        }
                        acc[key].changes.push(ch);
                        return acc;
                    }, {})
                );

                setProfiles(grouped);
                setProjects(projectData);
            } catch (e) {
                console.error(e);
                setError('Ошибка при загрузке данных');
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    /* ---------------------- helpers / ui ------------------------ */
    const toggleProfile = id => setExpProfiles(p => ({ ...p, [id]: !p[id] }));
    const toggleProject = id => setExpProjects(p => ({ ...p, [id]: !p[id] }));
    const toggleField = key => setExpFields(p => ({ ...p, [key]: !p[key] }));

    const truncate = (txt, key) => {
        const limit = 100;
        if (!txt || txt.length <= limit) return txt;
        return (
            <>
                {expandedFields[key] ? txt : txt.slice(0, limit) + '…'}
                <button
                    style={{ marginLeft: 8, background: 'none', border: 'none', color: 'blue', cursor: 'pointer' }}
                    onClick={() => toggleField(key)}
                >
                    {expandedFields[key] ? 'Скрыть' : 'Показать полностью'}
                </button>
            </>
        );
    };

    /* ---------------------- API-обработчики --------------------- */
    const handleApproveProfile = async (telegramId) => {
        if (!window.confirm('Одобрить этот профиль?')) return;
        try {
            await ProfileService.approveProfile(telegramId);
            setProfiles(p => p.filter(pr => pr.telegramId !== telegramId));
        } catch (e) {
            setError(`Ошибка при одобрении профиля: ${e.message}`);
        }
    };

    const handleRejectProfile = async (telegramId) => {
        const comment = prompt('Причина отказа (≥5 симв.):');
        if (!comment || comment.trim().length < 5) return alert('Нужно ≥5 символов');
        try {
            await ProfileService.rejectProfile(telegramId, comment);
            setProfiles(p => p.filter(pr => pr.telegramId !== telegramId));
        } catch (e) {
            setError(`Ошибка при отклонении профиля: ${e.message}`);
        }
    };

    const handleApproveProject = async (id) => {
        if (!window.confirm('Одобрить этот проект?')) return;
        try {
            await ProfileService.approveProject(id);
            setProjects(p => p.filter(pr => pr.id !== id));
        } catch (e) {
            setError(`Ошибка при одобрении проекта: ${e.message}`);
        }
    };

    const handleRejectProject = async (id) => {
        const comment = prompt('Причина отказа (≥5 симв.):');
        if (!comment || comment.trim().length < 5) return alert('Нужно ≥5 символов');
        try {
            await ProfileService.rejectProject(id, comment);
            setProjects(p => p.filter(pr => pr.id !== id));
        } catch (e) {
            setError(`Ошибка при отклонении проекта: ${e.message}`);
        }
    };

    /* -------------------------- style --------------------------- */
    const card = { border: '1px solid #ccc', borderRadius: 8, padding: 12, marginBottom: 12, background: '#f9f9f9' };
    const det = { marginTop: 10, padding: 8, background: '#f0f0f0', borderRadius: 4, whiteSpace: 'pre-wrap' };
    const btn = { padding: '6px 12px', border: 'none', borderRadius: 4, cursor: 'pointer', background: '#ddd', marginRight: 8 };

    /* -------------------------- render -------------------------- */
    return (
        <div className={s.moderationWrapper}>
            <h1>Модерация</h1>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            {isLoading ? (
                <p>Загрузка…</p>
            ) : (
                <>
                    {/* ---------- Профили ---------- */}
                    <h2>Профили ({profiles.length})</h2>
                    {profiles.length === 0 ? (
                        <p>Нет профилей на модерации</p>
                    ) : (
                        profiles.map(p => (
                            <div key={p.telegramId} className={s.card}>
                                {/* «шапка» */}
                                <div className={s.cardHead}>
                                    <img
                                        src={p.photo || 'https://via.placeholder.com/80'}
                                        alt="avatar"
                                        className={s.avatar}
                                    />
                                    <div className={s.mainInfo}>
                                        <h3 style={{ margin: 4 }}>
                                            {p.firstName} {p.lastName}
                                        </h3>
                                        <p style={{ margin: 4 }}>Telegram ID: {p.telegramId}</p>

                                        {/* ссылка + копировать */}
                                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                            <code style={{ fontSize: 14, flex: '1 1 160px' }}>
                                                {`https://pautinka.space/User/${p.id}`}
                                            </code>
                                            <button
                                                className={s.btn}
                                                style={{ background: '#a8d5ba' }}
                                                onClick={() => {
                                                    navigator.clipboard.writeText(
                                                        `https://pautinka.space/User/${p.id}`
                                                    );
                                                    alert('Ссылка скопирована!');
                                                }}
                                            >
                                                Копировать
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* кнопки действий */}
                                <div className={s.btnRow}>
                                    <button
                                        className={s.btn}
                                        onClick={() => handleApproveProfile(p.telegramId)}
                                    >
                                        Одобрить
                                    </button>
                                    <button
                                        className={s.btn}
                                        onClick={() => handleRejectProfile(p.telegramId)}
                                    >
                                        Отклонить
                                    </button>
                                    <button
                                        className={s.btn}
                                        onClick={() => toggleProfile(p.telegramId)}
                                    >
                                        {expandedProfiles[p.telegramId]
                                            ? 'Скрыть детали'
                                            : 'Детали'}
                                    </button>
                                </div>

                                {/* раскрытые изменения */}
                                {expandedProfiles[p.telegramId] && (
                                    <div className={s.details}>
                                        {p.changes.map((c, i) => (
                                            <div key={i} style={{ marginBottom: 8 }}>
                                                <p>
                                                    <b>Тип:</b> {c.changeType}
                                                </p>
                                                <p>
                                                    <b>Старое:</b>{' '}
                                                    {truncate(c.oldValue, `${p.telegramId}-${i}-o`) || '—'}
                                                </p>
                                                <p>
                                                    <b>Новое:</b>{' '}
                                                    {truncate(c.newValue, `${p.telegramId}-${i}-n`) || '—'}
                                                </p>
                                                <p>
                                                    <b>Комментарий:</b> {c.moderatorComment || '—'}
                                                </p>
                                                <p>
                                                    <b>Создано:</b>{' '}
                                                    {new Date(c.createdAt).toLocaleString()}
                                                </p>
                                                <hr />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))
                    )}

                    {/* ---------- Проекты (аналогично) ---------- */}
                    {/* Меняем только названия переменных и поля вывода */}
                    <h2>Проекты ({projects.length})</h2>
                    {projects.length === 0 ? (
                        <p>Нет проектов на модерации</p>
                    ) : (
                        projects.map(pr => (
                            <div key={pr.id} className={s.card}>
                                <h3>{pr.name}</h3>
                                <p>Telegram ID владельца: {pr.telegramId}</p>
                                <p>{pr.description || 'Нет описания'}</p>

                                <div className={s.btnRow}>
                                    <button
                                        className={s.btn}
                                        onClick={() => handleApproveProject(pr.id)}
                                    >
                                        Одобрить
                                    </button>
                                    <button
                                        className={s.btn}
                                        onClick={() => handleRejectProject(pr.id)}
                                    >
                                        Отклонить
                                    </button>
                                    <button
                                        className={s.btn}
                                        onClick={() => toggleProject(pr.id)}
                                    >
                                        {expandedProjects[pr.id] ? 'Скрыть детали' : 'Детали'}
                                    </button>
                                </div>

                                {expandedProjects[pr.id] && (
                                    <div className={s.details}>
                                        <p>
                                            <b>Описание:</b> {pr.description}
                                        </p>
                                        <p>
                                            <b>Теги:</b>{' '}
                                            {(pr.tags || []).map(t => t.tagName).join(', ')}
                                        </p>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </>
            )}
        </div>
    );
};

export default ModerationPage;
