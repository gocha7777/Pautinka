import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ProfileService from '../../api/Services/ProfileService';
import { API_BASE_URL } from '../../api/config'; // Убедитесь, что этот путь правильный
import '../../cssPages/Posts.scss'; // Подключи свои стили
import { VscAccount } from 'react-icons/vsc';

const AddParticipantsPage = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [selected, setSelected] = useState([]);
    const navigate = useNavigate();


    // Загружаем выбранных участников из localStorage при заходе
    useEffect(() => {
        const stored = localStorage.getItem('pendingParticipants');

        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed)) {
                    setSelected(parsed);
                }
            } catch (err) {
                console.warn("Ошибка при парсинге участников:", err);
            }
        }
    }, []);

    // Поиск по введённому запросу
    useEffect(() => {
        const timeout = setTimeout(() => {
            if (query.trim()) {
                ProfileService.searchUsers(query)
                    .then(setResults)
                    .catch((err) => {
                        console.error('Ошибка при поиске пользователей:', err);
                        setResults([]);
                    });
            } else {
                setResults([]);
            }
        }, 300);

        return () => clearTimeout(timeout);
    }, [query]);

    // Добавить или удалить участника
    const toggleSelect = (user) => {
        const userId = user.id || user.telegramId;

        if (!userId) {
            console.error("Ошибка: у пользователя нет id и telegramId", user);
            return;
        }

        const exists = selected.find(p => p.id === userId);

        if (exists) {
            setSelected(selected.filter(p => p.id !== userId));
        } else {
            setSelected([
                ...selected,
                {
                    id: user.userId || user.id, // или даже явно userId, если он приходит
                    name: `${user.firstName} ${user.lastName}`,
                    telegramId: user.telegramId || null,
                    photo: user.photo || null // Фото пользователя, если есть
                }
            ]);
        }
    };

    // Подтвердить выбор и вернуться
    const handleDone = () => {
        // Сохраняем выбранных участников в localStorage с их id
        localStorage.setItem('pendingParticipants', JSON.stringify(selected));
        navigate(-1);
    };

    // Функция для получения полного URL фото или использования иконки
    const getResolvedPhoto = (photoUrl) => {
        if (photoUrl) {
            return photoUrl.startsWith('http')
                ? photoUrl // Если уже полный URL
                : `${API_BASE_URL}${photoUrl}`;  // Формируем полный URL
        }
        return null; // Возвращаем null, чтобы показать иконку, если фото нет
    };

    return (
        <div className="search-page-container">
            <div className="search-card">
                <header className="search-header">
                    <h1 className="logo">Выбор участников</h1>
                </header>

                <div className="search-bar">
                    <input
                        type="text"
                        placeholder="Введите имя, фамилию или тег..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="search-input"
                    />
                    <button className="search-cancel-btn" onClick={() => setQuery('')}>
                        Очистить
                    </button>
                </div>

                <div className="users-container">
                    {results.length === 0 && query.trim() === '' && (
                        <p className="no-results">Начните вводить текст для поиска пользователей</p>
                    )}

                    {results.map((user) => {
                        const isSelected = selected.some(p => p.id === user.id);
                        const resolvedPhotoUrl = getResolvedPhoto(user.photo); // Подгружаем фото с сервера

                        return (
                            <div
                                key={user.id}
                                className={`user-card ${isSelected ? 'selected' : ''}`}
                                onClick={() => toggleSelect(user)}
                            >
                                {/* Если фото существует, подгружаем его, если нет - отображаем иконку */}
                                {resolvedPhotoUrl ? (
                                    <img
                                        src={resolvedPhotoUrl}
                                        
                                        className="user-photo"
                                        onError={(e) => e.target.src = 'path/to/default-avatar.png'} // Fallback на дефолтное изображение при ошибке
                                    />
                                ) : (
                                    <VscAccount size={48} color="#aaa" /> // Иконка, если фото отсутствует
                                )}
                                <div>
                                    {user.firstName} {user.lastName} — {user.statusShort}
                                    {isSelected && <span style={{ marginLeft: '10px' }}>✅</span>}
                                </div>
                            </div>
                        );
                    })}

                    {results.length === 0 && query.trim() !== '' && (
                        <p className="no-results">Пользователи не найдены</p>
                    )}
                </div>

                <button className="submit-button" onClick={handleDone}>
                    Готово ({selected.length})
                </button>
            </div>
        </div>
    );
};

export default AddParticipantsPage;
