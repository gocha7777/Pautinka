import React, { useRef, useState, useEffect } from 'react';   // ← добавили useEffect
import '../../cssPages/Posts.scss';
import JobButton from '../PostsPage/JobButton';
import TagsPost from '../PostsPage/TagsPost';
import ParticipantCard from '../PostsPage/ParticipantCard';

const ScrollToTop = ({ project, onExpandChange }) => {
    const panelRef = useRef(null);
    const touchStartY = useRef(0);
    const touchEndY = useRef(0);

    const [isExpanded, setIsExpanded] = useState(false);
    useEffect(() => {
        if (isExpanded) {
            const scrollY = window.scrollY;
            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollY}px`;
            document.body.style.width = '100%';
            document.body.dataset.scrollY = scrollY;
        } else {
            const scrollY = document.body.dataset.scrollY || '0';
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.width = '';
            window.scrollTo(0, parseInt(scrollY, 10));
            delete document.body.dataset.scrollY;
        }

        return () => {
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.width = '';
            delete document.body.dataset.scrollY;
        };
    }, [isExpanded]);


    const [expandedFields, setExpanded] = useState({});   // «развёрнутые» длинные тексты

    /* ────────── SWIPE HANDLERS ────────── */
    const handleTouchStart = e => { touchStartY.current = e.touches[0].clientY; };
    const handleTouchMove = e => {
        touchEndY.current = e.touches[0].clientY;

        const target = e.target;
        const scrollable = target.closest('.modal-inner-scrollable');

        if (!scrollable) {
            // если свайп не внутри scrollable области → блокируем scroll страницы
            e.preventDefault();
        }
    };

    const handleTouchEnd = () => {
        const diffY = touchStartY.current - touchEndY.current;
        if (Math.abs(diffY) < 30) return;                        // игнорируем «шум»
        if (diffY > 50 && !isExpanded) { setIsExpanded(true); onExpandChange(true); }
        if (diffY < -100 && isExpanded) { setIsExpanded(false); onExpandChange(false); }
    };

    /* ────────── Закрытие панели извне ────────── */
    const collapsePanel = () => {
        if (isExpanded) {
            setIsExpanded(false);
            onExpandChange(false);
        }
    };

    /* ▼▼▼  ВОТ ЗДЕСЬ  ▼▼▼ — эффект-очистка  */
    useEffect(() => {
        return () => {
            // когда ScrollToTop размонтируется (уход со страницы / смена проекта)
            onExpandChange(false);   // гарантируем, что меню снова видно
        };
    }, []);
    /* ▲▲▲ конец useEffect ▲▲▲ */

    /* ────────── HELPERS ────────── */
    const toggleField = key =>
        setExpanded(prev => ({ ...prev, [key]: !prev[key] }));

    const truncate = (text, key, limit = 100) => {
        if (!text || text.length <= limit) return text;
        return (
            <>
                {expandedFields[key] ? text : `${text.slice(0, limit)}...`}
                <button
                    style={{ marginLeft: 8, cursor: 'pointer', background: 'none', border: 'none', color: 'blue' }}
                    onClick={() => toggleField(key)}
                >
                    {expandedFields[key] ? 'Скрыть' : 'Показать полностью'}
                </button>
            </>
        );
    };

    const urlify = str =>
        str ? str.replace(/(https?:\/\/[^\s]+)/g, url =>
            `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`) : '';

    /* ────────── STYLES ────────── */
    // const detailsStyle = {
    //     marginTop: 10, padding: 8, backgroundColor: '#f0f0f0',
    //     borderRadius: 4, wordBreak: 'break-word', whiteSpace: 'pre-wrap'
    // };


    /* ────────── RENDER ────────── */
    return (
        <div
            ref={panelRef}
            className={`info-slide-panel ${isExpanded ? 'expanded' : 'collapsed'}`}
        >
            {/* ▸ Зона свайпа */}
            <div
                className="swipe-header"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                <div className="drag-bar" />

                {isExpanded ? (
                    <h1 className="post-title">{project.name}</h1>
                ) : (
                    <div
                        className="description-text"
                        dangerouslySetInnerHTML={{ __html: urlify(project?.description) }}
                    />
                )}
            </div>

            {/* ── Контент модалки ── */}
            {isExpanded && (
                <div className="content-modal">
                    <div className="modal-inner-scrollable">

                        {/* Теги */}
                        {!!project.tags?.length && (
                            <div className="section">
                                <TagsPost tags={project.tags.map(t => t.tagName)} />
                            </div>
                        )}

                        {/* Участники */}
                        <div className="section">
                            <h3>Участники</h3>
                            {project.participants?.length ? (
                                <div className="participants-grid">
                                    {project.participants.map((p, idx) => (
                                        <ParticipantCard
                                            key={`participant-${p.userId ?? p.id ?? p.telegramId}-${idx}`}
                                            userId={p.userId ?? p.id ?? p.telegramId}
                                            name={p.name}
                                            avatarUrl={p.photo}
                                            onClickBeforeNavigate={collapsePanel}  // ← передаём
                                        />
                                    ))}
                                </div>
                            ) : <p>Участников нет</p>}
                        </div>
                        <div className="section">
                            <h3 className="project-stage">
                                Стадия проекта:{project.stage}
                            </h3>
                        </div>

                        {/* Подробное описание */}
                        <div className="section">
                            <h3>Подробное описание</h3>
                            <div
                                // style={detailsStyle}
                                dangerouslySetInnerHTML={{ __html: urlify(project?.description) }}
                            />
                        </div>

                        {/* Вакансии */}
                        <div className="section">
                            <h3>Вакансии</h3>
                            {project.vacancies?.length ? (
                                project.vacancies.map((vac, i) => (
                                    <JobButton
                                        key={i}
                                        title={vac.title}
                                        subtitle={vac.level || 'Уровень не указан'}
                                        vacancy={vac}
                                        projectId={project.id}
                                    />
                                ))
                            ) : <p>Нет вакансий</p>}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ScrollToTop;
