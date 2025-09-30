import React from 'react';
import '../../cssPages/Posts.scss';
import { useNavigate } from 'react-router-dom';
const FloatingButton = ({ completion = 0 }) => {
    const navigate = useNavigate();

    const handleClick = () => {
        if (completion < 80) {
            alert('Чтобы создать проект, заполните профиль хотя бы на 80%');
            return;
        }
        navigate('/createproject');
    };

    return (
        <div className="floating-button" onClick={handleClick}>
            <div className="button-circle">
                <svg className="text-circle" viewBox="0 0 100 100">
                    <path
                        d="M 50,50 m -40,0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0"
                        id="circlePath"
                    />
                    <text>
                        <textPath href="#circlePath" startOffset="0%">
                            Управление проектами
                        </textPath>
                    </text>
                </svg>
                <span className="plus">+</span>
            </div>
        </div>
    );
};

export default FloatingButton;
