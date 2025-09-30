import React, { useEffect, useState } from 'react';
import '../../../cssPages/Posts.scss';
import { useNavigate } from 'react-router-dom';
import ProfileService from '../../../api/Services/ProfileService';
import TELEGRAM_ID from '../../../api/telegramId';
import MiniProjectCard from '../MiniProjectCard';

/**
 * Страница «Ваши проекты» (без списка откликов).
 * Отсюда можно перейти на отдельную страницу «Мои отклики».
 */
const CreateProject = () => {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [applicationsCount, setApplicationsCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = async () => {
        try {
            const telegramId = TELEGRAM_ID || localStorage.getItem('telegramId');
            if (!telegramId) throw new Error('Не удалось получить Telegram ID');

            // Получаем проекты и количество откликов параллельно
            const [projectsRes, applicationsRes] = await Promise.all([
                ProfileService.getProjects(telegramId),
                ProfileService.getApplications(telegramId)
            ]);

            setProjects(projectsRes.data || projectsRes);
            const apps = applicationsRes.data || applicationsRes;

            if (Array.isArray(apps)) {
                const seen = new Set();
                const uniqueApps = apps.filter(app => {
                    const key = `${app.projectId}-${app.vacancyId}-${app.telegramId}`;
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                });
                setApplicationsCount(uniqueApps.length);
            } else {
                setApplicationsCount(0);
            }

        } catch (err) {
            console.error(err);
            setError('Ошибка при загрузке данных');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDeleteProject = async (projectId) => {
        try {
            await ProfileService.deleteProject(projectId);
            setProjects((prev) => prev.filter((p) => p.id !== projectId));
        } catch (err) {
            console.error('Ошибка при удалении проекта:', err);
            alert('Ошибка при удалении проекта');
        }
    };

    return (
        <div className="create-project">
            <header className="header">
                <button className="back-button" onClick={() => window.history.back()}>
                    ←
                </button>
                <h1 className="title">Ваши проекты</h1>
                {/* 🔗 Переход на страницу откликов */}
                <button className="applications-nav-button" onClick={() => navigate('/myapplications')}>
                    Мои отклики {applicationsCount > 0 && `(${applicationsCount})`}
                </button>

            </header>

            <div className="content">
                {isLoading ? (
                    <p>Загрузка…</p>
                ) : error ? (
                    <p className="error">{error}</p>
                ) : projects.length ? (
                    <div className="projects-list">
                        {projects.map((project) => (
                            <MiniProjectCard
                                key={project.id}
                                project={project}
                                onClick={() => navigate(`/project/${project.id}/applications`)}
                                onDelete={handleDeleteProject}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="no-projects-text">У вас пока нет проектов…</p>
                )}

                {/* + Кнопка */}
                <div className="add-project" onClick={() => navigate('/createprojectpage')}>
                    <div className="add-project-button">
                        <span className="plus">+</span>
                    </div>
                    <p className="add-project-text">Добавить проект</p>
                </div>
            </div>
        </div>
    );
};

export default CreateProject;
