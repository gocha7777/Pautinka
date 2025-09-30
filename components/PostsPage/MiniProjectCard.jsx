import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../cssPages/Posts.scss';
import { API_BASE_URL } from '../../api/config';
import { Trash } from 'lucide-react'; // Иконка мусорки

const MiniProjectCard = ({ project, onClick, onDelete, showDeleteButton = true }) => {
    const navigate = useNavigate();
    const [imageError, setImageError] = useState(false);

    const handleImageError = () => {
        console.error('Ошибка при загрузке изображения', `${API_BASE_URL}${project.coverImage}`);
        setImageError(true);
    };

    const handleCardClick = (e) => {
        if (onClick) {
            onClick(e);
        } else {
            navigate(`/project/${project.id}/details`);
        }
    };

    const handleDeleteClick = (e) => {
        e.stopPropagation();
        if (onDelete) {
            onDelete(project.id);
        }
    };

    return (
        <div
            className="project-card"
            onClick={handleCardClick}
            style={{ cursor: 'pointer', position: 'relative' }}
        >
            <div
                className="project-image"
                style={{
                    backgroundImage: `url(${imageError
                        ? '/default-project-image.png'
                        : `${API_BASE_URL}${project.coverImage}`})`,
                }}
            >
                <img
                    src={`${API_BASE_URL}${project.coverImage}`}
                    style={{ display: 'none' }}
                    onError={handleImageError}
                />
            </div>

            <div className="project-details">
                <h2>{project.name || 'Без названия'}</h2>

                <div className="tags">
                    {project.tags && project.tags.length > 0
                        ? project.tags.map((tag, index) => (
                            <span key={index} className="tag">
                                {tag.tagName || 'Без тега'}
                            </span>
                        ))
                        : null}
                </div>

                <p>{project.description || 'Без описания'}</p>

                <p>
                    <strong>Статус:</strong> {project.status || '—'}
                </p>
            </div>

            {showDeleteButton && (
                <button
                    className="delete-button"
                    onClick={handleDeleteClick}
                    title="Удалить проект"
                >
                    <Trash size={16} color="white" />
                </button>
            )}
        </div>
    );
};

export default MiniProjectCard;
