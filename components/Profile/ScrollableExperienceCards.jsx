import React from 'react';

const ScrollableExperienceCards = ({ experiences = [], totalExperience = '' }) => {
    const getYearEnding = (years) => {
        const y = parseInt(years, 10);
        if (y === 1) return 'год';
        if (y >= 2 && y <= 4) return 'года';
        return 'лет';
    };

    return (
        <div className="scrollable-experience">
            <h2 className="total-experience">Опыт работы: {totalExperience}</h2>
            <div className="experience-cards-wrapper">
                <div className="experience-cards">
                    {experiences.length > 0 ? (
                        experiences.map((exp, index) => (
                            <div
                                key={index}
                                className="experience-card"
                            >
                                <div className="experience-logo">
                                    <img
                                        src={exp.logoUrl || '/placeholder-logo.png'}  // <-- используем logoUrl
                                        alt={exp.company || 'Логотип'}
                                        className="company-logo"
                                    />

                                </div>
                                <div className="card-details">
                                    <strong className="company-name">{exp.company}</strong>
                                    <p className="position">{exp.position}</p>
                                    <span className="duration">{exp.duration}</span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="no-experiences">Опыт работы отсутствует.</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ScrollableExperienceCards;
