import React, { useState, useEffect } from 'react';
import ProfileService from '../../api/Services/ProfileService';
import TELEGRAM_ID from '../../api/telegramId';

const AvatarSection = () => {
    const [avatar, setAvatar] = useState(null);

    useEffect(() => {
        const fetchAndUploadAvatar = async () => {
            // Получаем данные пользователя из Telegram Web App API
            const telegramUser = window.Telegram?.WebApp?.initDataUnsafe?.user;

            if (telegramUser && telegramUser.photo_url) {
                const telegramAvatarUrl = telegramUser.photo_url; // Получаем ссылку на аватарку из Telegram

                // Отправляем аватарку на сервер
                try {
                    await ProfileService.saveTelegramAvatar(telegramAvatarUrl);  // Передаем правильный payload

                    // Сохраняем URL аватарки для отображения
                    setAvatar(telegramAvatarUrl);
                } catch (error) {
                    console.error("❌ Ошибка при отправке аватарки:", error);
                }
            } else {
                console.warn('⚠️ Не удалось получить аватарку из данных Telegram.');
            }
        };

        fetchAndUploadAvatar();
    }, []);

    return (
        <div className="avatar-section">
            <div className="avatar-label">
                {avatar ? (
                    <img className="avatar" src={avatar} />
                ) : (
                    <img className="avatar" src="https://via.placeholder.com/150" />
                )}
            </div>
        </div>
    );
};

export default AvatarSection;
