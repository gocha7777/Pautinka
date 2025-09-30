// MyApplications.jsx – версия с поддержкой числовых статусов (0 / 1 / 2)

import React, { useEffect, useState, useRef } from 'react';
import '../../cssPages/MyApplications.scss';
import { useNavigate } from 'react-router-dom';
import ProfileService from '../../api/Services/ProfileService';
import TELEGRAM_ID from '../../api/telegramId';

/** ─────────── helpers ─────────── */
const numericMap = { 0: 'pending', 1: 'accepted', 2: 'rejected' };

/** ─────────── Карточка отклика ─────────── */
const ApplicationCard = ({ application, onClick }) => {
    const projectId = application.project?.id ?? application.projectId ?? null;
    const title =
        application.project?.title ??
        application.projectTitle ??
        application.projectName ??
        'Неизвестный проект';
    const shortDesc =
        application.vacancyTitle ?? application.project?.shortDescription ?? '';

    // status может прийти числом (0/1/2) или строкой
    const rawStatus = application.status ?? application.applicationStatus ?? 'pending';
    const normalized = (numericMap[rawStatus] || rawStatus)?.toLowerCase?.(); // теперь 'Accepted' → 'accepted'


    const statusLookUp = {
        pending: 'На рассмотрении',
        accepted: 'Принят',
        rejected: 'Отклонён'
    };

    const clickable = normalized === 'pending' && projectId;

    return (
        <div
            className={`application-card${clickable ? ' clickable' : ''}`}
            // onClick={clickable ? onClick : undefined}
            role={clickable ? 'button' : undefined}
        >
            <div className="application-card__content">
                <h3 className="application-card__title">Проект: {title}</h3>
                {shortDesc && (
                    <p className="application-card__description">Вакансия: {shortDesc}</p>
                )}
            </div>
            <div className={`application-card__status application-card__status--${normalized}`}>
                {statusLookUp[normalized]}
            </div>
        </div>
    );
};

/** ─────────── Страница «Мои отклики» ─────────── */
const MyApplications = () => {
    const navigate = useNavigate();
    const [applications, setApplications] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('all');  // all | pending | accepted | rejected
    const intervalRef = useRef(null);
    console.log(applications);

    const fetchData = async () => {
        try {
            const telegramId =
                TELEGRAM_ID || localStorage.getItem('telegramId');
            if (!telegramId) throw new Error('Не удалось получить Telegram ID');

            const res = await ProfileService.getApplications(telegramId);
            const data = res.data || res;
            const uniqueApps = [];
            const seen = new Set();
            for (const app of data) {
                const key = `${app.projectId}-${app.vacancyId}-${app.telegramId}`;
                if (!seen.has(key)) {
                    uniqueApps.push(app);
                    seen.add(key);
                }
            }
            setApplications(uniqueApps);

        } catch (err) {
            console.error(err);
            setError('Ошибка при загрузке данных');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        intervalRef.current = setInterval(fetchData, 15000);
        return () => clearInterval(intervalRef.current);
    }, []);

    const filteredApps = applications.filter(app => {
        const statusStr = numericMap[app.status] || app.status;
        console.log("Сравниваем:", statusStr, "vs", filter);

        return filter === 'all' ? true : statusStr.toLowerCase() === filter.toLowerCase();


    });

    const handleCardClick = app => {
        navigate(
            `/application/${app.projectId}/${app.vacancyId}/${app.telegramId}`,
            { state: { from: '/myapplications' } }
        );
    };

    return (
        <div className="my-applications">
            <header className="header">
                <button className="back-button" onClick={() => window.history.back()}>
                    <h2 className="title">← Мои отклики</h2>
                </button>
            </header>

            {/* Фильтр */}
            <div className="filter-buttons">
                {['all', 'pending', 'accepted', 'rejected'].map(f => (
                    <button
                        key={f}
                        className={`filter-button ${filter === f ? 'active' : ''}`}
                        onClick={() => setFilter(f)}
                    >
                        {f === 'all'
                            ? 'Все'
                            : {
                                pending: 'На рассмотрении',
                                accepted: 'Приняты',
                                rejected: 'Отклонены'
                            }[f]}
                    </button>
                ))}
            </div>

            {/* Список */}
            <div className="applications">
                {isLoading ? (
                    <p>Загрузка…</p>
                ) : error ? (
                    <p className="error">{error}</p>
                ) : filteredApps.length ? (
                    <div className="applications-list">
                        {filteredApps.map((app, idx) => (
                            <ApplicationCard
                                key={`${app.projectId}-${app.vacancyId}-${app.telegramId}`}
                                application={app}
                                onClick={() => handleCardClick(app)}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="no-projects-text">У вас пока нет откликов…</p>
                )}
            </div>
        </div>
    );
};

export default MyApplications;
