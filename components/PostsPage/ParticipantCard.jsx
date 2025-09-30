// ParticipantCard.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { VscAccount } from 'react-icons/vsc';
import '../../cssPages/Posts.scss';
import { API_BASE_URL } from '../../api/config';

const ParticipantCard = ({
    userId,
    name,
    avatarUrl,
    onClickBeforeNavigate = () => { }
}) => {
    const navigate = useNavigate();

    /* ---------- формируем URL аватарки ---------- */
    const fullUrl = avatarUrl
        ? avatarUrl.startsWith('/uploads')
            ? `${API_BASE_URL}${avatarUrl}`
            : avatarUrl
        : '';

    /* ---------- fallback — пустая картинка ---------- */
    const onError = (e) => {
        e.target.src = '/placeholder-avatar.png'; // свой плейсхолдер
    };

    /* ---------- Переход ---------- */
    const goToProfile = (e) => {
        e.stopPropagation();
        onClickBeforeNavigate();            // закрываем модалку / открываем меню
        if (userId !== null && userId !== undefined) {
            navigate(`/user/${userId}`);
        }
    };

    return (
        <div
            className="participant-card"
            onClick={goToProfile}
            style={{ cursor: userId ? 'pointer' : 'default' }}
        >
            {fullUrl ? (
                <img src={fullUrl} onError={onError} className="participant-avatar" />
            ) : (
                <VscAccount size={80} color="#aaa" />
            )}
            <div className="participant-info">
                <div className="participant-name">{name}</div>
            </div>
        </div>
    );
};

export default ParticipantCard;
