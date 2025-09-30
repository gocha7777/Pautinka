import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import ProfileService from '../../api/Services/ProfileService';
import TELEGRAM_ID from '../../api/telegramId';
import '../../cssPages/EditPages.scss';

const Moderation1 = () => {
    const navigate = useNavigate();
    const [status, setStatus] = useState(null);
    const [statusDate, setStatusDate] = useState('');
    const [rejectionReason, setRejectionReason] = useState('');

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const profile = await ProfileService.getProfileByTelegramId(TELEGRAM_ID);

                if (profile?.moderationStatus) {
                    const normalizedStatus = profile.moderationStatus.toLowerCase();
                    setStatus(normalizedStatus);
                    setStatusDate(profile.statusUpdatedAt || '');
                    if (normalizedStatus === 'rejected') {
                        setRejectionReason(profile.rejectionReason || '');
                    }
                } else {
                    setStatus(null);
                }
            } catch (error) {
                console.error('Ошибка при загрузке статуса:', error);
                setStatus(null);
            }
        };

        fetchStatus();
        const interval = setInterval(fetchStatus, 10000); // каждые 10 секунд

        return () => clearInterval(interval);
    }, []);

    // Если статус approved, сразу возвращаем пользователя обратно на профиль
    useEffect(() => {
        if (status === 'approved') {
            navigate('/profile'); // или другой путь, если надо
        }
    }, [status, navigate]);

    const steps = [
        {
            key: 'pending',
            title: 'Заявка отправлена',
            description: 'Заявка успешно отправлена и поставлена в очередь на обработку.',
        },
        {
            key: 'in_review',
            title: 'Заявка в работе',
            description: 'Модератор проверяет ваш профиль.',
        },
        {
            key: 'rejected',
            title: 'заявка одобрена/отклонена',
            description: 'Заявка отклонена: Причина:' + (rejectionReason || 'Профиль не прошёл модерацию.'),
        },
    ];


    const currentStepIndex = steps.findIndex(step => step.key === status);

    if (!status) {
        return (
            <div className="status-page">
                <div className="status-header">
                    <FiArrowLeft onClick={() => navigate(-1)} size={24} className="back-icon" />
                    <h1>Статус заявки</h1>
                </div>
                <p className="status-description">Статус профиля не найден или профиль ещё не отправлен на модерацию.</p>
            </div>
        );
    }

    return (
        <div className="status-page">
            <div className="status-header">
                <FiArrowLeft onClick={() => navigate(-1)} size={24} className="back-icon" />
                <h1>Статус заявки</h1>
            </div>

            <div className="status-timeline">
                {steps.map((step, index) => (
                    <div
                        key={step.key}
                        className={`status-step ${index <= currentStepIndex ? 'active' : ''}`}
                    >
                        <div className="status-marker"></div>
                        <div className="status-content">
                            <div className="status-title">
                                {step.title}
                                {index === currentStepIndex && statusDate && (
                                    <span className="status-date">
                                        {new Date(statusDate).toLocaleDateString()}
                                    </span>
                                )}
                            </div>
                            {index === currentStepIndex && (
                                <div className="status-description">{step.description}</div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Moderation1;
