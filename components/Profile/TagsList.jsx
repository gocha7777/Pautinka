import React, { useState } from 'react';
import { FaExclamationCircle } from 'react-icons/fa';

const TagsList = ({ tags = [], isPublic = false, onAddTag }) => {
    const [showAllTags, setShowAllTags] = useState(false);

    const visibleTags = showAllTags ? tags : tags.slice(0, 6);

    const handleToggleTags = () => {
        setShowAllTags(!showAllTags);
    };

    return (
        <div className="tags-list tags-list-user">
            {/* Если тегов нет и профиль приватный — текстовая кнопка */}
            {tags.length === 0 && !isPublic && (
                <div className="tag tag-placeholder" style={{ color: '#888' }}>
                    <span onClick={onAddTag} style={{ cursor: 'pointer' }}>
                        Добавьте навык
                    </span>
                </div>
            )}

            {/* Список тегов */}
            {visibleTags.map((tag, index) => (
                <div key={index} className="tag">
                    <span>{tag.tagName}</span>
                    {!isPublic && tag.isDraft && (
                        <FaExclamationCircle
                            title="Это черновик, ожидающий модерации"
                            style={{ color: '#e69900', marginLeft: 4 }}
                        />
                    )}
                </div>
            ))}

            {/* Кнопка "плюсик" для добавления нового тега */}
            {!isPublic && tags.length > 0 && (
                <button className="add-tag" onClick={onAddTag}>
                    +
                </button>
            )}

            {/* Кнопка "Показать все теги" */}
            {tags.length > 6 && (
                <div className="show-all-tags" onClick={handleToggleTags}>
                    {showAllTags ? 'Скрыть теги' : 'Показать все теги'}
                </div>
            )}
        </div>
    );
};

export default TagsList;
