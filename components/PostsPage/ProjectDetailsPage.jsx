import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ProfileService from '../../api/Services/ProfileService';
import '../../cssPages/Posts.scss';
import ParticipantCard from '../PostsPage/ParticipantCard';
import JobButton from '../PostsPage/JobButton';
import TagsPost from '../PostsPage/TagsPost';

const ProjectDetailsPage = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    console.log(project);
    
    useEffect(() => {
        const fetchProject = async () => {
            try {
                const data = await ProfileService.getProjectById(projectId);
                console.log(data);
                
                setProject(data);
            } catch (err) {
                setError('Ошибка загрузки проекта');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchProject();
    }, [projectId]);

    const formatDescriptionWithLinks = (description) => {
        if (!description) return '';
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        return description.replace(urlRegex, (url) => {
            return `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`;
        });
    };

    if (loading) return <p>Загрузка...</p>;
    if (error) return <p className="error">{error}</p>;

    return (
        <div className="project-details-page">
            <button className="back-button" onClick={() => navigate(-1)}>← Назад</button>

            <div className="project-header">
                <h1>{project.name || 'Без названия'}</h1>
                <p><strong>Стадия:</strong> {project.stage || '—'}</p>
            </div>

            {project.coverImage && (
                <div className="project-cover-container">
                    <img src={project.coverImage} className="project-cover" />
                </div>
            )}

            <div className="project-content">
                {project.tags?.length > 0 && (
                    <div className="section">
                        <h3>Теги</h3>
                        <TagsPost tags={project.tags.map(t => t.tagName)} />
                    </div>
                )}

                <div className="section">
                    <h3>Описание</h3>
                    <div
                        className="description-text"
                        dangerouslySetInnerHTML={{ __html: formatDescriptionWithLinks(project.description) }}
                    />
                </div>

                <div className="section">
                    <h3>Участники</h3>
                    {project.participants?.length > 0 ? (
                        <div className="participants-grid">
                            {project.participants.map((p, idx) => (
                                <ParticipantCard
                                    key={`participant-${p.id ?? ''}-${p.telegramId ?? ''}-${idx}`}
                                    name={p.name}
                                    avatarUrl={p.photo}
                                />
                            ))}
                        </div>
                    ) : (
                        <p>Участников нет</p>
                    )}
                </div>

                <div className="section">
                    <h3>Вакансии</h3>
                    {project.vacancies?.length > 0 ? (
                        project.vacancies.map((v, idx) => (
                            <JobButton
                                key={idx}
                                title={v.title}
                                subtitle={v.level || 'Уровень не указан'}
                                vacancy={v}
                                projectId={project.id}
                            />
                        ))
                    ) : (
                        <p>Нет вакансий</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProjectDetailsPage;
