// ✅ ApplicationView.jsx — версия со статусами, без удаления записи

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ProfileService from '../../api/Services/ProfileService';
import '../../cssPages/Posts.scss';
import UserCardReplyProfile from '../User/UserCard';

const ApplicationView = () => {
    const { projectId, vacancyId, telegramId } = useParams();
    const navigate = useNavigate();

    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchApplication = async () => {
            try {
                const data = await ProfileService.getApplicationsForProject(projectId);
                const matched = data.find(
                    app =>
                        String(app.vacancyId) === vacancyId &&
                        String(app.telegramId) === telegramId &&
                        (app.status === 'Pending' || app.status === 0) // числом или строкой
                );

                setApplication(matched);
            } catch (err) {
                setError('Не удалось загрузить отклик');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchApplication();
    }, [projectId, vacancyId, telegramId]);

    const handleAccept = async () => {
        try {
            await ProfileService.addUserToProjectTeam(projectId, telegramId);

            // Порядок: projectId, vacancyId, telegramId, 'accepted'
            await ProfileService.updateApplicationStatus(
                projectId,
                vacancyId,
                telegramId,
                'Accepted' // с большой буквы!
            );
            setApplication(null); // обновляем состояние

            alert('Пользователь добавлен в проект');
            window.history.back();
        } catch (err) {
            console.error(err);
            alert('Ошибка при добавлении участника');
        }
    };

    const handleReject = async () => {
        try {
            await ProfileService.updateApplicationStatus(
                projectId,
                vacancyId,
                telegramId,
                'Rejected'
            );
            setApplication(null); // обновляем состояние
            alert('Отклик отклонён');
            window.history.back();
        } catch (err) {
            console.error(err);
            alert('Ошибка при отклонении отклика');
        }
    };


    if (loading) return <p>Загрузка...</p>;
    if (error || !application) return <p className="error">{error || 'Отклик не найден'}</p>;

    return (
        <div className="create-project">
            <div className="job-header">
                <button className="back-button" onClick={() => window.history.back()}>
                    ←
                </button>
                <h1 className="job-title">Просмотр отклика</h1>
            </div>

            <div className="container">
                <h3>{application.vacancyTitle}</h3>
                <UserCardReplyProfile
                    id={application.userId}
                    name={application.userName}
                    photo={application.userPhoto || '/foto/default-avatar.png'}
                    hideReplyButton={true}
                />

                <div className="cover-letter">
                    <label>Сопроводительное письмо</label>
                    <div className="cover-letter-box">
                        <span>{application.coverLetter}</span>
                    </div>
                </div>

                <div className="action-buttons">
                    <button className="subscribe-btn" onClick={handleAccept}>
                        Принять
                    </button>
                    <button className="message-btn" onClick={handleReject}>
                        Отклонить заявку
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ApplicationView;
