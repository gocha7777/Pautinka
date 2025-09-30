import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../../cssPages/SearchPage.scss';
import UserCardSubscribeMessage from '../User/UserCard1';
import ProfileService from '../../api/Services/ProfileService';
import TELEGRAM_ID from '../../api/telegramId';

const SearchPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const params = new URLSearchParams(location.search);
    const initialQuery = params.get('q') || '';

    const [searchQuery, setSearchQuery] = useState(initialQuery);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [subscriptions, setSubscriptions] = useState({});
    const [tags, setTags] = useState([]);  // Состояние для тегов
    const [filteredTags, setFilteredTags] = useState([]);  // Состояние для фильтрованных тегов

    const currentUserTelegramId = TELEGRAM_ID;

    // Функция для получения всех тегов с сервера
    useEffect(() => {
        const fetchTags = async () => {
            try {
                const allTags = await ProfileService.getAllAvailableTags();  // Используем getAllAvailableTags для получения всех тегов
                setTags(allTags || []);
            } catch (error) {
                console.error('Ошибка при загрузке тегов:', error);
            }
        };

        fetchTags();
    }, []);

    // Загрузка пользователей
    useEffect(() => {
        const fetchUsers = async () => {
            const trimmedQuery = searchQuery.trim();
            if (!trimmedQuery) {
                setUsers([]);
                return;
            }

            setLoading(true);
            try {
                console.log('Отправка запроса на сервер с query:', trimmedQuery);
                const userResponse = await ProfileService.searchUsers(trimmedQuery);
                const userList = userResponse || [];
                console.log('Полученные пользователи:', userList);

                const userIds = userList.map(user => user.telegramId);
                await checkSubscriptionStatus(currentUserTelegramId, userIds);
                setUsers(userList);
            } catch (error) {
                console.error('Ошибка при загрузке пользователей:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, [searchQuery]);

    // Проверка подписок
    const checkSubscriptionStatus = async (followerTelegramId, followeeTelegramIds) => {
        try {
            const results = await ProfileService.checkSubscriptionStatus(followerTelegramId, followeeTelegramIds);
            const subscriptionStatusMap = results.reduce((acc, { followeeTelegramId, isSubscribed }) => {
                acc[followeeTelegramId] = isSubscribed;
                return acc;
            }, {});
            setSubscriptions(subscriptionStatusMap);
        } catch (error) {
            console.error('Ошибка при проверке подписки:', error);
        }
    };

    // Обработчик ввода в поисковой строке
    const handleSearchInputChange = (e) => {
        const newQuery = e.target.value;
        setSearchQuery(newQuery);
        filterTags(newQuery);
        navigate(`?q=${encodeURIComponent(newQuery)}`);
    };

    // Фильтрация тегов по поисковому запросу
    const filterTags = (query) => {
        // Проверяем, что каждый элемент tags является объектом с ключом tagName
        if (query === '') {
            setFilteredTags([]); // Сбрасываем теги, если строка пустая
        } else {
            const filtered = tags.filter(tag => tag.tagName.toLowerCase().includes(query.toLowerCase()));
            setFilteredTags(filtered);
        }
    };

    // Обработчик клика по тегу
    const handleTagClick = (tag) => {
        setSearchQuery(tag);
        navigate(`?q=${encodeURIComponent(tag)}`);
    };

    // Обработчик отмены поиска
    const handleCancelClick = () => {
        setSearchQuery('');
        navigate('?q=');
        setUsers([]);
        setFilteredTags([]);  // Сбрасываем теги при отмене поиска
    };

    // Обработчик подписки
    const handleFollow = async (telegramId) => {
        try {
            await ProfileService.followUser(telegramId);
            setSubscriptions((prev) => ({
                ...prev,
                [telegramId]: true
            }));
        } catch (error) {
            console.error('Ошибка при подписке:', error);
        }
    };

    // Обработчик отписки
    const handleUnfollow = async (telegramId) => {
        try {
            await ProfileService.unfollowUser(telegramId);
            setSubscriptions((prev) => ({
                ...prev,
                [telegramId]: false
            }));
        } catch (error) {
            console.error('Ошибка при отписке:', error);
        }
    };

    return (
        <div className="search-page-container">
            <div className="search-card">
                <header className="search-header">
                    <img src="https://i.ibb.co/N23TmCwp/Frame-20-2.png" className="icon" alt="Паутинка" />
                    <h1 className="logo">Паутинка</h1>
                </header>
                <div className="search-bar-tags-container">
                    <div className="search-bar">
                        <input
                            type="text"
                            placeholder="Введите теги, имя или фамилию..."
                            value={searchQuery}
                            onChange={handleSearchInputChange}
                            className="search-input"
                        />
                        <button className="search-cancel-btn" onClick={handleCancelClick}>
                            Отмена
                        </button>
                    </div>

                    <div className="tags-container">
                        {filteredTags.map((tag, index) => (
                            <span
                                key={index}
                                className="tag"
                                onClick={() => handleTagClick(tag.tagName)} // При клике на тег, устанавливаем его как запрос
                            >
                                {tag.tagName}
                            </span>
                        ))}
                    </div>
                </div>


                <div className="users-container">
                    {loading ? (
                        <p>Загрузка...</p>
                    ) : (
                        users.map((user) => (
                            <UserCardSubscribeMessage
                                key={user.id}
                                id={user.id}
                                name={`${user.firstName || ''} ${user.lastName || ''}`.trim()}
                                role={user.statusShort || 'Пользователь'}
                                photo={user.photo}
                                telegramId={user.telegramId}
                                initialIsSubscribed={subscriptions[user.telegramId] || false}
                                onSubscribeClick={() => {
                                    if (subscriptions[user.telegramId]) {
                                        handleUnfollow(user.telegramId);
                                    } else {
                                        handleFollow(user.telegramId);
                                    }
                                }}
                            />
                        ))
                    )}
                    {users.length === 0 && !loading ? (
                        <p className="no-results">Пользователи не найдены</p>
                    ) : null}
                </div>
            </div>
        </div>
    );
};

export default SearchPage;
