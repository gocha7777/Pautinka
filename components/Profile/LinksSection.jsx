import React from 'react';
import { FaPen, FaExclamationCircle, FaGlobe } from 'react-icons/fa';
import { SiTelegram } from 'react-icons/si';

const LinksSection = ({ links = [], isEditing, onEditLinks }) => {

    // Функция для рендеринга иконки
    const renderIcon = (url) => {
        if (url.includes('t.me')) {
            return <SiTelegram size={20} style={{ marginRight: 4, color: '#0088cc' }} />;
        }
        try {
            const domain = new URL(url).hostname;
            const iconUrl = `https://logo.clearbit.com/${domain}`;
            return (
                <img
                    src={iconUrl}
                    className="link-icon"
                    style={{ width: 20, height: 20, marginRight: 4, objectFit: 'contain' }}
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/16'; }}
                />
            );
        } catch {
            return <FaGlobe size={20} style={{ marginRight: 4 }} />;
        }
    };

    return (
        <div className="links-section">
            <strong className="section-title">Ссылки</strong>
            <div className="link-buttons-container">
                {links.length === 0 ? (
                    <div className="links-placeholder">
                        <span className="about-placeholder">
                            Добавьте ссылки на ваши соцсети, портфолио или другие ресурсы
                        </span>
                        {isEditing && (
                            <button className="edit-button" onClick={onEditLinks}>
                                <FaPen className="icon" />
                            </button>
                        )}
                    </div>
                ) : (
                    links.map((link, index) => {
                        const isTelegram = link.url?.includes('t.me');
                        if (isTelegram) {
                        }

                        return (
                            <div
                                key={index}
                                className="link-button-wrapper"
                                style={{
                                    backgroundColor: link.isDraft ? 'rgba(255,165,0,0.1)' : 'transparent',
                                    borderLeft: link.isDraft ? '4px solid orange' : 'none',
                                    paddingLeft: link.isDraft ? '8px' : undefined,
                                }}
                            >
                                <a
                                    href={link.url}
                                    className="link-button-profile"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {renderIcon(link.url)}
                                    {(link.type || link.name)?.slice(0, 10)}
                                    {(link.type || link.name)?.length > 10 && '…'}
                                    {link.isDraft && (
                                        <FaExclamationCircle
                                            title="Это черновик, ожидающий модерации"
                                            style={{ color: '#e69900', marginLeft: 4 }}
                                        />
                                    )}
                                </a>
                            </div>
                        );
                    })
                )}
            </div>
            {isEditing && links.length > 0 && (
                <button className="edit-button" onClick={onEditLinks}>
                    <FaPen className="icon" />
                </button>
            )}
        </div>
    );
};

export default LinksSection;
