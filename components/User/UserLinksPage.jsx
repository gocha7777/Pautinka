import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ProfileService from '../../api/Services/ProfileService';
import LinksSection from '../Profile/LinksSection';
import { API_BASE_URL } from '../../api/config';
import { VscAccount } from 'react-icons/vsc';
import '../../cssPages/SearchPage.scss';

const UserLinksPage = () => {
    const [user, setUser] = useState(null);
    const { id } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        ProfileService.getUserById(id)
            .then(setUser)
            .catch(console.error);
    }, [id]);

    const renderAvatar = () => {
        if (!user?.photo) {
            return <VscAccount size={160} />;
        }

        const resolvedPhoto = user.photo.startsWith('http')
            ? user.photo
            : `${API_BASE_URL}${user.photo.startsWith('/') ? '' : '/'}${user.photo}`;

        return <img src={resolvedPhoto} className="avatar-img" />;
    };

    if (!user) return <p>Загрузка...</p>;

    return (
        <div className="user-links-page">
            <div className="user-links-card">
                <button className="back-button" onClick={() => navigate(-1)}>← Назад</button>
                <div className="user-photo-section">
                    <div className="user-photo">
                        {renderAvatar()}
                    </div>
                    <h2 className="user-name-heading">{user.firstName || 'Пользователь'}</h2>
                </div>

                {/* <h2 className="links-heading">Ссылки пользователя {user.firstName}</h2>  */}
                <LinksSection links={user.links || []} isEditing={false} />
            </div>
        </div>
    );
};

export default UserLinksPage;
