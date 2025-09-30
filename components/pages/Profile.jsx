import React, { useState, useEffect } from 'react';
import '../../cssPages/Styles.scss';
import { useNavigate, useLocation } from 'react-router-dom';
import AvatarSection from '../Profile/AvatarSection';
// import StatsRow from '../Profile/StatsRow';
import BlogBox from '../Profile/BlogBox';
import TagsList from '../Profile/TagsList';
import StatusBlock from '../Profile/StatusBlock';
import AboutMe from '../Profile/AboutMe';
import LinksSection from '../Profile/LinksSection';
import ExperienceSection from '../Profile/ExperienceSection';
import InfoField from '../Profile/InfoField';
import ProfileService from '../../api/Services/ProfileService';
import TELEGRAM_ID from '../../api/telegramId';
import { getDraftProfile, saveDraftProfile, clearDraftProfile } from '../../context/draftStorage';
import { API_BASE_URL } from '../../api/config';
import { FiEye } from "react-icons/fi";
import { ShieldCheck, ShieldAlert, Clock } from 'lucide-react';
import calculateProfileCompletion from '../../utils/calculateProfileCompletion';

const saveTelegramLinkIfMissing = async (profileData) => {
    const telegramUser = window.Telegram?.WebApp?.initDataUnsafe?.user;

    if (!telegramUser || !telegramUser.username) {
        console.warn('⚠️ Недостаточно данных: Telegram-пользователь или username отсутствует.');
        return profileData.links || [];
    }

    const telegramLink = {
        url: `https://t.me/${telegramUser.username}`,
        type: 'Telegram'
    };

    const telegramAvatar = 'https://cdn4.cdn-telegram.org/file/axbqO1...jpg'; // обрезано для краткости

    try {
        const updatedLinks = [...(profileData.links || [])];
        const alreadyExists = profileData.links?.some(link => link.url === telegramLink.url);
        if (!alreadyExists) {
            updatedLinks.push(telegramLink);
        }

        if (telegramAvatar) {
            await ProfileService.saveTelegramAvatar(telegramAvatar);
        }

        await ProfileService.updateUserLinksByTelegramId(TELEGRAM_ID, updatedLinks);
        return updatedLinks;
    } catch (err) {
        console.error('❌ Ошибка при добавлении Telegram-ссылки или аватарки:', err);
        return profileData.links;
    }
};


const Profile = () => {
    const [isEditing, setIsEditing] = useState(localStorage.getItem('isEditing') === 'true');
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editedProfile, setEditedProfile] = useState({});
    const [role, setRole] = useState(null);
    const [avatarUrl, setAvatarUrl] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                let data = await ProfileService.getProfileByTelegramId(TELEGRAM_ID);
                if (!data) {
                    data = await ProfileService.getOrCreateUser({ telegramId: TELEGRAM_ID });
                }

                const draft = JSON.parse(localStorage.getItem(`pendingProfile_${TELEGRAM_ID}`)) || {};
                const combinedExperiences = [...(data.experiences || [])];
                (draft.experiences || []).forEach((draftExp) => {
                    const existingIndex = combinedExperiences.findIndex(
                        e => e.company === draftExp.company && e.role === draftExp.role
                    );
                    if (existingIndex !== -1) {
                        combinedExperiences[existingIndex] = { ...draftExp, isDraft: true };
                    } else {
                        combinedExperiences.push({ ...draftExp, isDraft: true });
                    }
                });

                const serverLinks = data.links || [];
                const draftLinks = draft.links || [];
                const filteredDraftLinks = draftLinks.filter(draftLink =>
                    !serverLinks.some(serverLink =>
                        serverLink.url === draftLink.url && serverLink.type === draftLink.type
                    )
                );
                const combinedLinks = [
                    ...serverLinks,
                    ...filteredDraftLinks.map(link => ({ ...link, isDraft: true }))
                ];

                const serverTags = data.tags || [];
                const draftTagsRaw = draft.tags || [];
                const draftTagSet = new Set(draftTagsRaw);
                const combinedTagNames = new Set([...serverTags, ...draftTagsRaw]);

                const combinedTags = Array.from(combinedTagNames).map(tagName => ({
                    tagName,
                    isDraft: draftTagSet.has(tagName)
                }));

                const combined = {
                    ...data,
                    ...draft,
                    experiences: combinedExperiences,
                    links: combinedLinks,
                    tags: combinedTags,
                    description: draft.description ?? data.description,
                };

                const rawPhoto = isEditing ? draft.photo ?? data.photo : data.photo;
                if (rawPhoto) {
                    let resolved = rawPhoto.startsWith('http')
                        ? rawPhoto
                        : `${API_BASE_URL}${rawPhoto.startsWith('/') ? '' : '/'}${rawPhoto}`;
                    setAvatarUrl(resolved);
                } else {
                    setAvatarUrl('https://via.placeholder.com/150');
                }

                const updatedLinks = await saveTelegramLinkIfMissing(combined);
                setProfile(prevProfile => ({ ...prevProfile, links: updatedLinks }));

                setProfile(combined);
                setEditedProfile({
                    firstName: combined.firstName,
                    lastName: combined.lastName,
                    middleName: combined.middleName,
                    phone: combined.phone,
                    email: combined.email,
                    university: combined.university,
                    birthDate: combined.birthDate
                        ? combined.birthDate.slice(0, 10).split('-').reverse().join('.')
                        : '',
                    course: combined.course,
                });

                setRole(combined.role);
            } catch (error) {
                console.error("Ошибка при загрузке профиля:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [location]);

    const handleEditToggle = () => {
        const newEditingStatus = !isEditing;
        setIsEditing(newEditingStatus);
        localStorage.setItem('isEditing', newEditingStatus);
    };

    const handleChange = (field, value) => {
        setEditedProfile((prev) => ({ ...prev, [field]: value }));
        saveDraftProfile(field, value);
        setProfile((prev) => ({ ...prev, [field]: value }));
    };

    const handleAvatarUpload = async (file) => {
        const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'];
        const fileExtension = file.name.split('.').pop().toLowerCase();
        if (!allowedExtensions.includes(fileExtension)) {
            alert('❌ Неподдерживаемый формат файла.');
            return;
        }

        try {
            const res = await ProfileService.uploadAvatar(file, TELEGRAM_ID);
            saveDraftProfile('photo', res.path);
        } catch (err) {
            console.error('Ошибка загрузки аватарки', err);
            alert('❌ Не удалось загрузить фото.');
        }
    };

    const sendAllChangesToModeration = async () => {
        try {
            const draft = getDraftProfile();
            const shortStatusToSend =
                draft.shortStatus !== undefined &&
                    draft.shortStatus !== (profile?.statusShort ?? '')
                    ? draft.shortStatus
                    : null;

            const longStatusToSend = draft.longStatus ?? [];

            if (shortStatusToSend !== null || longStatusToSend.length > 0) {
                await ProfileService.updateUserStatusByTelegramId(
                    TELEGRAM_ID,
                    shortStatusToSend ?? '',
                    longStatusToSend
                );
            }

            await ProfileService.sendToModeration({
                telegramId: String(TELEGRAM_ID),
                changes: draft,
                submittedAt: new Date().toISOString(),
            });

            localStorage.removeItem(`pendingProfile_${TELEGRAM_ID}`);
            clearDraftProfile();
            alert("Профиль успешно отправлен на модерацию!");

            const updatedProfile = await ProfileService.getProfileByTelegramId(TELEGRAM_ID);
            setProfile(updatedProfile);
            setEditedProfile({});
            setIsEditing(false);
        } catch (error) {
            console.error("Ошибка при отправке изменений:", error);
            alert("Ошибка при отправке изменений");
        }
    };

    if (loading) return <div>Загрузка...</div>;
    if (!profile) return <div>Профиль не найден</div>;
    const draft = getDraftProfile();
    const effectiveProfile = {
        ...profile,
        statusShort: profile.statusShort || draft?.statusShort,
        description: profile.description || draft?.description,
        direction: profile.direction || draft?.direction,
    };

    const progress = calculateProfileCompletion(effectiveProfile);



    return (
        <div className="profile-container">
            {profile?.moderationStatus && profile?.moderationStatus !== 'approved' && (
                <div className="profile-preview-button" onClick={() => navigate('/profile/moderation')}>
                    {['Pending', 'In_review'].includes(profile.moderationStatus) && <Clock size={24} />}
                    {profile.moderationStatus === 'Rejected' && <ShieldAlert size={24} color="#FF0000" />}
                </div>
            )}

            <div className="profile-card">


                <AvatarSection
                    avatarUrl={avatarUrl}
                    name={profile.firstName}
                    isEditing={isEditing}
                    onAvatarChange={handleAvatarUpload}
                />

                <button className="toggle-edit" onClick={handleEditToggle}>
                    {isEditing ? 'Просмотр' : 'Редактировать профиль'}
                </button>

                {/* 💡 Прогресс-бар */}
                <div className="profile-progress-bar-wrapper">
                    <div className="profile-progress-text">Заполнено: {progress}%</div>
                    <div className="profile-progress-bar">
                        <div className="profile-progress-bar-fill" style={{ width: `${progress}%` }} />
                    </div>
                </div>

                <div className="info-grid">
                    <div className="info-row">
                        <InfoField
                            fields={['Фамилия', 'Имя', 'Отчество', 'Телефон', 'Почта']}
                            className="info-left"
                            isEditing={isEditing}
                            profile={profile}
                            onChange={handleChange}
                        />
                        <div className="blogbox-container">
                            <InfoField
                                fields={['ВУЗ', 'Направление', 'Курс']}
                                className="info-right"
                                isEditing={isEditing}
                                profile={profile}
                                onChange={handleChange}
                            />
                            <BlogBox />
                        </div>
                    </div>
                </div>

                <TagsList
                    tags={profile.tags || []}
                    isEditing={isEditing}
                    onAddTag={() => navigate('/profile/add-tag')}
                />
                <StatusBlock
                    statusShort={profile.statusShort || ''}
                    statusLong={profile.statusLong || []}
                    isEditing={isEditing}
                    onEditStatus={() => navigate('/profile/edit-status')}
                />

                <div className="profile-sections-layout">
                    <div className="profile-sections-right">
                        <AboutMe
                            description={profile.description || ''}
                            isEditing={isEditing}
                            onEditAboutMe={() => navigate('/profile/edit-about-me', { state: { profile } })}
                        />
                    </div>
                    <div className="profile-sections-left">
                        <LinksSection
                            links={profile.links || []}
                            isEditing={isEditing}
                            onEditLinks={() => navigate('/profile/edit-links')}
                        />
                        <ExperienceSection
                            experience={profile.experiences || []}
                            isEditing={isEditing}
                            onEditExperience={() => navigate('/profile/edit-experience')}
                        />
                    </div>
                </div>

                {role === 'moderator' && (
                    <div className="moderation-button-container">
                        <button
                            className="moderation-button"
                            onClick={async () => {
                                try {
                                    await ProfileService.setAllProfilesInReview();
                                    navigate('/moderation');
                                } catch (err) {
                                    console.error('Ошибка при обновлении статусов:', err);
                                    alert('Ошибка при обновлении статусов профилей.');
                                }
                            }}
                        >
                            Профили на модерации
                        </button>
                    </div>
                )}

                {isEditing && (
                    <div className="moderation-button-container">
                        <button className="moderation-button" onClick={sendAllChangesToModeration}>
                            Отправить на модерацию
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;
