import React, { useState } from 'react';
import '../../cssPages/SearchPage.scss';
import { useNavigate } from 'react-router-dom';
import { VscAccount } from 'react-icons/vsc';
import { API_BASE_URL } from '../../api/config'; // 👈 не забудь импортировать

const UserCard = ({
    id,
    name,
    role,
    photo,
    telegramId,
    isSubscribed,
    onSubscribeClick,
    replyButtonText = "Отклик", // Текст для кнопки отклика
    hideReplyButton = false, // Логика для скрытия кнопки отклика
    onReplyClick // Функция для обработки отклика
}) => {
    const navigate = useNavigate();
    const [isReplied, setIsReplied] = useState(false); // Состояние для отслеживания отклика

    const handleCardClick = () => {
        // Переход на страницу профиля
        navigate(`/user/${id}`);
    };

    const handleMessageClick = (e) => {
        e.stopPropagation(); // Прекращаем распространение события, чтобы не переходить по карточке
        navigate(`/user/${id}/links`); // Перенаправляем на страницу с контактами/ссылками
    };

    const handleSubscribeClick = (e) => {
        e.stopPropagation();
        // Логика для подписки/отписки
        if (onSubscribeClick) {
            onSubscribeClick();
        }
    };

    const handleReplyClick = (e) => {
        e.stopPropagation();
        if (onReplyClick) {
            onReplyClick();
            setIsReplied(true); // Помечаем, что отклик был сделан
        } else {
            // Если нет переданной функции onReplyClick, перенаправляем на другую страницу
            navigate(`/user/${id}/links`);
        }
    };

    const resolvedPhoto = photo
        ? (photo.startsWith('http') ? photo : `${API_BASE_URL}${photo}`)
        : null;

    return (
        <div className="user-card" onClick={handleCardClick}>
            <div className="user-photo">
                {resolvedPhoto ? (
                    <img src={resolvedPhoto}/>
                ) : (
                    <VscAccount size={48} />
                )}
            </div>

            <div className="user-info">
                <h3 className="user-name">{name}</h3>
                {/* Ограничиваем описание до 100 символов */}
                <p className="user-role">{role.length > 70 ? `${role.substring(0, 70)}...` : role}</p>
            </div>

            <div className="user-actions">
                {/* Кнопка для подписки или отписки */}
                <button className="subscribe-btn" onClick={handleCardClick}>
                    профиль
                </button>
                {/* Логика для кнопок: отображаем "Написать" или "Отклик" в зависимости от состояния */}
                {!hideReplyButton && (
                    <>
                        <button className="message-btn" onClick={handleMessageClick}>
                            Написать {/* Кнопка "Написать" после отклика */}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default UserCard;
