import axiosRepository from "../axiosRepository";
import TELEGRAM_ID from "../telegramId";

const getProfileByTelegramId = async (telegramId) => {

    const response = await axiosRepository.get(`api/User/get-user-by-telegram/${telegramId}`);
    return response.data;
};

const getOrCreateUser = async (payload) => {
    const response = await axiosRepository.post("api/User/get-or-create", payload);
    return response.data;
};
const getUserById = async (id) => {
    const response = await axiosRepository.get(`api/User/${id}`);
    return response.data;
};

const updateUser = async (id, user) => {
    const response = await axiosRepository.put(`api/User/${id}`, user);
    return response.data;
};

const updateUserDescriptionByTelegramId = async (telegramId, description) => {
    return axiosRepository.patch(
        `api/User/update-description/${telegramId}`,
        { description }, // просто строка!
        {
            headers: { 'Content-Type': 'application/json' }
        }
    );
};

const getAllAvailableTags = async () => {
    const response = await axiosRepository.get('api/User/tags');
    return response.data;
};

// Обновление тегов по Telegram ID
const updateUserTagsByTelegramId = async (telegramId, tags) => {
    const tagNames = tags.map(tag => typeof tag === 'string' ? tag : tag.tagName); // ✅ корректно обрабатывает оба случая


    return axiosRepository.patch(
        `api/User/update-tags/${telegramId}`,
        tagNames,
        {
            headers: { 'Content-Type': 'application/json' }
        }
    );
};




// Обновление статуса по Telegram ID
const updateUserStatusByTelegramId = async (telegramId, shortStatus, longStatusRaw) => {
    const longStatus = Array.isArray(longStatusRaw)
        ? longStatusRaw
        : longStatusRaw.split(',').map(s => s.trim());


    return axiosRepository.patch(
        `api/User/update-status/${telegramId}`,
        {
            shortStatus,
            longStatus
        },
        {
            headers: { 'Content-Type': 'application/json' }
        }
    );
};


const saveTelegramAvatar = async (photoUrl) => {

    try {
        const payload = {
            telegramId: TELEGRAM_ID.toString(),  // Убедитесь, что здесь передается строка
            photo: photoUrl,          // Ссылка на аватарку
        };

        // Отправляем URL аватарки на сервер
        const response = await axiosRepository.post('/api/User/update-profile', payload);

    } catch (error) {
        console.error('❌ Ошибка при сохранении аватарки:', error);
    }
};



// Обновление ссылок по Telegram ID
const updateUserLinksByTelegramId = async (telegramId, links) => {

    return axiosRepository.patch(
        `api/User/update-links/${telegramId}`,
        links, // отправляем массив напрямую!
        { headers: { 'Content-Type': 'application/json' } }
    );
};

// Обновление опыта работы по Telegram ID
const updateUserExperienceByTelegramId = async (telegramId, experience) => {

    return axiosRepository.patch(
        `api/User/update-experiences/${telegramId}`,
        experience,
        {
            headers: { 'Content-Type': 'application/json' }
        }
    );
};
// В ProfileService.js
const updateUserProfileByTelegramId = async (telegramId, profileData) => {
    return axiosRepository.patch(
        `api/User/update-profile/${telegramId}`,
        profileData,
        {
            headers: { 'Content-Type': 'application/json' }
        }
    );
};



// Добавляем функцию getProfile для совместимости
const getProfile = async () => {
    // Здесь можно реализовать получение профиля текущего пользователя
    // Например, получить Telegram ID из localStorage или другого источника
    const telegramId = TELEGRAM_ID || localStorage.getItem('telegramId');
    if (!telegramId) throw new Error('Telegram ID not found');
    return getProfileByTelegramId(telegramId);
};


const sendToModeration = async (payload) => {

    const response = await axiosRepository.post(
        `/api/User/send-to-moderation`,
        payload,
        {
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            }
        }
    );
    return response.data;
};

// const submitForModeration = async (payload) => {
//     return axiosRepository.post('api/Moderation/submit', payload, {
//         headers: { 'Content-Type': 'application/json' }, 
//     });
// };

export const deleteTagImmediately = async (telegramId, tagName) => {
    return fetch(`/api/profile/remove-tag`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telegramId, tagName })
    });
};
export const deleteUserLinkByIndex = async (telegramId, index) => {
    return fetch(`/api/User/delete-link`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ telegramId, index })
    });
};



const savePendingChange = async (field, newValue) => {
    const payload = {
        telegramId: TELEGRAM_ID.toString(), // обязательно строкой
        changeType: field,
        newValue: newValue
    };


    return axiosRepository.post('api/User/save-change', payload);
};




const getProfilesForModeration = async () => {
    const response = await axiosRepository.get('/api/User/profiles-for-moderation');
    return response.data;
};
const approveProfile = async (telegramId) => {
    try {
        const response = await axiosRepository.post(`api/User/approve-profile/${telegramId}`);
        return response.data;
    } catch (error) {
        console.error('Ошибка при одобрении профиля:', error);
        throw error;
    }
};

const setProfileInReview = async (telegramId) => {
    const response = await axiosRepository.post(`api/User/set-in-review/${telegramId}`);
    return response.data;
};


const rejectProfile = async (telegramId, comment) => {
    const response = await axiosRepository.post(`api/User/reject-profile/${telegramId}`, { comment });
    return response.data;
};
const getProfileWithRoleCheck = async () => {
    const profile = await getProfile();
    if (!profile.role) {
        throw new Error('Роль пользователя не определена');
    }
    return profile;
};
const createProject = async (project) => {
    return axiosRepository.post('api/User/create-project', project, {
        headers: {
            'Content-Type': 'application/json',
        }
    });
};

const getProjectById = async (projectId) => {
    const response = await axiosRepository.get(`/api/User/project/${projectId}`);
    return response.data;
};
const getVacancyById = async (projectId, vacancyId) => {
    const response = await axiosRepository.get(`/api/User/project/${projectId}/vacancy/${vacancyId}`);
    return response.data;
};

const getProjects = async (telegramId) => {

    return axiosRepository.get(`api/User/projects/${telegramId}`);
};
// Получить проекты на модерацию
const getProjectsForModeration = async () => {
    const response = await axiosRepository.get('/api/User/projects-for-moderation');

    return response.data;
};

// Одобрить проект
const approveProject = async (projectId) => {
    const response = await axiosRepository.post(`/api/User/approve-project/${projectId}`)
    return response.data;
};

// Отклонить проект
const rejectProject = async (projectId, comment) => {
    return axiosRepository.post(
        `/api/User/reject-project/${projectId}`,
        { comment },
        { headers: { 'Content-Type': 'application/json' } }
    );
};

const getAllProjects = async () => {
    const response = await axiosRepository.get('/api/User/all-projects');
    return response.data;
};
const uploadProjectCover = async (file) => {

    const formData = new FormData();
    formData.append("image", file); // <--- должно совпадать с именем параметра в контроллере

    const response = await axiosRepository.post(
        'api/User/upload-project-cover',
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }
    );
    return response.data;
};
// ✅ Добавлено: отправка заявки на вакансию
const sendApplication = async (data) => {
    return axiosRepository.post('/api/User/apply', data);
};
const getApplications = async (telegramId) => {
    return axiosRepository.get(`/api/User/applications/${telegramId}`);
};

const getAllApplications = async () => {
    const response = await axiosRepository.get('/api/User/all-applications');
    return response.data;
};

const getApplicationsForProject = async (projectId) => {
    const response = await axiosRepository.get(`/api/User/project-applications/${projectId}`);
    return response.data;
};
// В конец объекта export default
const searchUsers = async (query) => {
    const trimmedQuery = query?.trim();
    if (!trimmedQuery) {
        throw new Error('Query is required');
    }

    console.log('Отправка запроса с query:', trimmedQuery);  // Логируем параметр перед отправкой

    // Пробуем передать параметр напрямую в URL
    const response = await axiosRepository.get(`/api/User/search-users?query=${encodeURIComponent(trimmedQuery)}`);

    return response.data;
};

const uploadAvatar = async (file, telegramId) => {
    if (!file || !telegramId) throw new Error('File and telegramId are required');

    const formData = new FormData();
    formData.append('image', file);  // Используем 'image' как в контроллере

    const response = await axiosRepository.post(
        `/api/User/upload-avatar?telegramId=${telegramId}`,  // Параметр в URL
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
    );

    return response.data;
};


const deleteApplication = async (projectId, vacancyId, telegramId) => {
    return axiosRepository.delete(`/api/User/application`, {
        params: { projectId, vacancyId, telegramId }
    });
};
const addProjectParticipant = async (projectId, name) => {
    return axiosRepository.post('/api/User/add-participant', { projectId, name });
};

const addUserToProjectTeam = async (projectId, telegramId) => {
    return axiosRepository.post('/api/User/add-to-project-team', {
        projectId,
        telegramId
    });
};
const setAllProfilesInReview = async () => {
    const response = await axiosRepository.post('api/User/set-all-in-review');
    return response.data;
};
export const followUser = async (telegramId) => {
    const payload = {
        followerTelegramId: TELEGRAM_ID.toString(),
        followeeTelegramId: telegramId.toString()
    };

    try {
        const response = await axiosRepository.post('/api/User/follow', payload);
        return response.data;
    } catch (error) {
        console.error("Ошибка при подписке:", error);
        throw error;
    }
};

export const unfollowUser = async (telegramId) => {
    const payload = {
        followerTelegramId: TELEGRAM_ID.toString(),
        followeeTelegramId: telegramId.toString()
    };

    try {
        await axiosRepository.post('/api/User/unfollow', payload); // отправляем данные на сервер
    } catch (error) {
        console.error("Ошибка при отписке:", error);
    }
};


const getUserStats = async (userId) => {
    try {
        const response = await axiosRepository.get(`/api/User/${userId}/stats`);
        return response.data;
    } catch (error) {
        console.error("Ошибка при получении статистики:", error);
        throw error;
    }
};


const updateUserPhotoByTelegram = async (telegramAvatarUrl) => {
    if (telegramAvatarUrl) {
        try {
            // Отправляем ссылку на сервер для сохранения в базе данных
            const response = await ProfileService.updateUserPhotoByTelegram(telegramAvatarUrl); // Убедитесь, что на бэкенде есть соответствующий метод для сохранения
        } catch (error) {
            console.error("Ошибка при сохранении аватарки:", error);
        }
    }
};
// Функция для проверки подписки на сервере
// Функция для проверки подписки для одного пользователя
// export const checkIfSubscribed = async (followerTelegramId, followeeTelegramId) => {
//     try {
//         const response = await fetch(`https://localhost:7268/api/User/is-subscribed?followerTelegramId=${followerTelegramId}&followeeTelegramId=${followeeTelegramId}`, {
//             method: 'GET',
//             headers: { 'Content-Type': 'application/json' },
//         });

//         if (response.ok) {
//             const data = await response.json();
//             return { followeeTelegramId, isSubscribed: data.isSubscribed }; // Возвращаем объект с ID и статусом подписки
//         } else {
//             throw new Error("Ошибка на сервере: " + response.statusText);
//         }
//     } catch (error) {
//         console.error("Ошибка при проверке подписки:", error);
//         return { followeeTelegramId, isSubscribed: false }; // В случае ошибки возвращаем false для подписки
//     }
// };

// Функция для получения статуса подписки для нескольких пользователей
export const checkSubscriptionStatus = async (followerTelegramId, followeeTelegramIds) => {
    try {
        const results = await Promise.all(
            followeeTelegramIds.map(followeeTelegramId =>
                checkIfSubscribed(followerTelegramId, followeeTelegramId)  // Асинхронный запрос для каждого пользователя
            )
        );

        return results;  // Возвращаем массив с объектами для каждого пользователя
    } catch (error) {
        console.error("Ошибка при проверке подписки для нескольких пользователей:", error);
        return [];  // В случае ошибки возвращаем пустой массив
    }
};


const deleteProject = async (projectId) => {
    return axiosRepository.delete(`/api/User/delete-project/${projectId}`);
};



const getPendingProfileChanges = async () => {
    const response = await axiosRepository.get('/api/User/pending-profile-changes');
    return response.data;
};
const updateApplicationStatus = async (
    projectId,        // ЧИСЛО
    vacancyId,        // ЧИСЛО
    telegramId,       // СТРОКА
    status            // 'pending' | 'accepted' | 'rejected'
) => {
    return axiosRepository.patch(
        `/api/projects/${projectId}/vacancies/${vacancyId}/applications/${telegramId}`,
        { status },                                    // <-- только это поле
        { headers: { 'Content-Type': 'application/json' } }
    );
};




export default {
    getProfileByTelegramId,
    getOrCreateUser,
    updateUser,
    getProfile,
    updateUserDescriptionByTelegramId,
    updateUserTagsByTelegramId,
    updateUserStatusByTelegramId,
    updateUserLinksByTelegramId,
    updateUserExperienceByTelegramId,
    getAllAvailableTags,
    updateUserProfileByTelegramId,
    sendToModeration,
    getProfilesForModeration,
    approveProfile,
    rejectProfile,
    getProfileWithRoleCheck,
    savePendingChange,
    deleteTagImmediately,
    createProject,
    getProjects,
    getProjectsForModeration,
    approveProject,
    rejectProject,
    getAllProjects,
    uploadProjectCover,
    getProjectById,
    getVacancyById,
    sendApplication,
    getApplications,
    getAllApplications,
    getApplicationsForProject,
    deleteUserLinkByIndex,
    searchUsers,
    uploadAvatar,
    deleteApplication,
    addProjectParticipant,
    addUserToProjectTeam,
    getUserById,
    setProfileInReview,
    setAllProfilesInReview,
    followUser,
    unfollowUser,
    getUserStats,
    updateUserPhotoByTelegram,
    saveTelegramAvatar,
    // checkIfSubscribed,
    checkSubscriptionStatus,
    deleteProject,
    getPendingProfileChanges,
    updateApplicationStatus,
};

