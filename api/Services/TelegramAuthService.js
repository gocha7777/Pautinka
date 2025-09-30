import axiosRepository from '../axiosRepository';

const API_URL = 'api/User/get-or-create';

const getTelegramUser = () => {
  if (window.Telegram && window.Telegram.WebApp) {
    const initData = window.Telegram.WebApp.initDataUnsafe;

    if (initData?.user) {
      Object.entries(initData.user).forEach(([key, value]) => {
      });
    } else {
      console.warn('⚠️ Пользователь не найден в initDataUnsafe.');
    }

    return initData?.user || null;
  }

  console.warn('⚠️ Telegram WebApp не найден.');
  return null;
};

const saveTelegramLinkIfMissing = async (profileData) => {
  const telegramUser = window.Telegram?.WebApp?.initDataUnsafe?.user;

  if (!telegramUser || !telegramUser.username) {
    console.warn('⚠️ Недостаточно данных: Telegram-пользователь или username отсутствует.');
    return;
  }

  const telegramLink = {
    url: `https://t.me/${telegramUser.username}`,
    type: 'Telegram'
  };

  try {
    // Проверяем, есть ли уже ссылка на Telegram
    const alreadyExists = profileData.links?.some(link => link.url === telegramLink.url);
    if (alreadyExists) {
      return profileData.links;  // Возвращаем существующие ссылки
    }

    const updatedLinks = [...(profileData.links || []), telegramLink];
    await ProfileService.updateUserLinksByTelegramId(TELEGRAM_ID, updatedLinks);

    return updatedLinks;  // Возвращаем обновленные ссылки
  } catch (err) {
    console.error('❌ Ошибка при добавлении Telegram-ссылки:', err);
    return profileData.links;  // Возвращаем существующие ссылки в случае ошибки
  }
};

// Сохраняем аватарку на сервере
const saveTelegramAvatar = async () => {
  const telegramUser = getTelegramUser();

  if (!telegramUser || !telegramUser.photo_url) {
    console.warn('⚠️ Нет данных о пользователе или аватарке.');
    return;
  }

  try {
    // Отправляем запрос на сервер для сохранения URL аватарки
    const response = await axiosRepository.post('/api/User/update-profile', {
      telegramId: telegramUser.id,
      photo: telegramUser.photo_url,  // Передаем URL аватарки
    });

  } catch (error) {
    console.error('❌ Ошибка при сохранении аватарки:', error);
  }
};


const authorize = async (initDataOrId) => {
  if (!initDataOrId) {
    console.error('initDataOrId отсутствует. Проверьте данные перед отправкой.');
    return { success: false, error: 'initDataOrId is required.' };
  }

  try {
    const response = await axiosRepository.post(API_URL, { telegramId: initDataOrId });

    const user = window.Telegram?.WebApp?.initDataUnsafe?.user;
    if (user) {
      // Добавление ссылки на Telegram на сервер
      await saveTelegramLinkIfMissing(user);
      // Сохраняем аватарку с Telegram
      await saveTelegramAvatar(); // Добавляем вызов сохранения аватарки
    }

    return response.data;
  } catch (error) {
    console.error('Ошибка при авторизации через Telegram:', error);
    return { success: false, error: error.response?.data || error.message };
  }
};


export default {
  getTelegramUser,
  authorize,
  saveTelegramAvatar
};
