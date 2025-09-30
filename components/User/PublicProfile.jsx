import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AvatarSection from '../Profile/AvatarSection';
import TagsList from '../Profile/TagsList';
import StatusBlock from '../Profile/StatusBlock';
import AboutMe from '../Profile/AboutMe';
import InfoField from '../Profile/InfoField';
import ScrollableExperienceCards from '../Profile/ScrollableExperienceCards'; // Компонент для отображения опыта
import ProfileService from '../../api/Services/ProfileService';
import { API_BASE_URL } from '../../api/config';
import { VscAccount } from 'react-icons/vsc';
import styles from '../../cssPages/PublicProfile.module.scss'; // Модуль стилей

const PublicProfile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { id } = useParams();

    // Функция для вычисления общего опыта работы
    const calculateTotalExperience = (experiences) => {
        let totalMonths = 0;

        for (const exp of experiences || []) {
            if (!exp.startDate || !exp.endDate) continue;

            const start = new Date(exp.startDate);
            const end = new Date(exp.endDate);

            const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
            if (months > 0) totalMonths += months;
        }

        const years = Math.floor(totalMonths / 12);
        const months = totalMonths % 12;

        if (years === 0 && months === 0) return 'меньше месяца';
        return `${years ? `${years} ${years === 1 ? 'год' : 'года'}` : ''}${years && months ? ' ' : ''}${months ? `${months} мес.` : ''}`;
    };

    useEffect(() => {
        ProfileService.getUserById(id)

            .then(setProfile)
            .catch(err => console.error('Ошибка при загрузке профиля:', err))
            .finally(() => setLoading(false));
    }, [id]);
    console.log(profile);

    if (loading) return <div>Загрузка...</div>;
    if (!profile) return <div>Профиль не найден</div>;

    const renderAvatar = () => {
        if (!profile.photo) {
            return <VscAccount size={160} />;
        }

        const resolvedPhoto = profile.photo.startsWith('http')
            ? profile.photo
            : `${API_BASE_URL}${profile.photo.startsWith('/') ? '' : '/'}${profile.photo}`;

        return <img src={resolvedPhoto} className={styles.avatarImg} />;
    };

    // Преобразуем опыт работы для корректного отображения
    const experienceTransformed = (profile.experiences || []).map((exp) => {
        const logoUrl = exp.logoUrl
            ? exp.logoUrl
            : exp.company
                ? `https://logo.clearbit.com/${exp.company.toLowerCase().replace(/\s+/g, '')}.com`
                : '/placeholder-logo.png';

        return {
            logoUrl,  // <-- важно!
            company: exp.company || 'Компания',
            position: exp.role || 'Должность',
            duration: exp.startDate && exp.endDate
                ? `${new Date(exp.startDate).toLocaleDateString('ru-RU', { month: '2-digit', year: '2-digit' })} - ${new Date(exp.endDate).toLocaleDateString('ru-RU', { month: '2-digit', year: '2-digit' })}`
                : 'Дата не указана',
        };
    });

    // Проверяем, есть ли хотя бы одна информация, чтобы отобразить
    const hasContent = profile.statusShort || profile.statusLong || profile.university || profile.course || profile.experiences.length > 0 || profile.tags.length > 0 || profile.description;

    return (
        <div className={styles.profileContainer}>
            <div className={styles.profileCard}>

                <div onClick={() => window.history.back()} className={styles.backToProfileButton}>
                    <h3> ← Назад </h3>
                </div>

                <div className={styles.profilePhoto}>
                    {renderAvatar()}
                </div>

                {/* Имя под аватаркой */}
                <div className={styles.profileName}>
                    <p>{profile.lastName} {profile.firstName} </p>
                </div>

                {/* Статус отображается, если он есть */}
                {profile.statusShort || profile.statusLong.length > 0 ? (
                    <StatusBlock
                        statusShort={profile.statusShort || ''}
                        statusLong={profile.statusLong || []}
                        isPublic={true}
                    />
                ) : null}

                <div className={styles.moderationButtonContainer}>
                    <button className={styles.moderationButton} onClick={() => navigate(`/user/${id}/links`)}>
                        Написать
                    </button>
                </div>

                {/* Теги отображаются, если они есть */}
                {profile.tags && profile.tags.length > 0 && (
                    <TagsList
                        tags={(profile.tags || []).map(tag => ({ tagName: tag }))}
                        isPublic={true}
                    />
                )}

                {/* ВУЗ, курс и направление отображаются только если есть данные */}
                {(profile.university || profile.course || profile.major) && (
                    <InfoField
                        fields={['ВУЗ', 'Курс', 'Направление']}
                        data={[
                            profile.university || '—',
                            profile.course || '—',
                            profile.major || '—'
                        ]}
                        className="info-right flex"
                    />
                )}


                {/* Описание отображается только если есть */}
                {profile.description && <AboutMe description={profile.description || ''} />}

                {/* Опыт работы отображается только если есть */}
                {profile.experiences && profile.experiences.length > 0 && (
                    <ScrollableExperienceCards
                        experiences={experienceTransformed}  // <-- смена на plural 'experiences'
                        totalExperience={calculateTotalExperience(profile.experiences || [])}
                    />

                )}

                {/* Если нет информации для отображения, показываем сообщение */}
                {!hasContent && (
                    <div className="no-content-message">
                        Профиль не содержит информации для отображения.
                    </div>
                )}
            </div>
        </div>
    );
};

export default PublicProfile;
