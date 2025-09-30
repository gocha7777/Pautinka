// src/components/Buttons/BottomNav.jsx
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import '../../cssPages/BottomNav.css';
import { FaRegUserCircle } from 'react-icons/fa';
import { FaEdit } from 'react-icons/fa';
import { FaUsers } from 'react-icons/fa';
import { MdAddCard } from 'react-icons/md';

const BottomNav = ({ isModalExpanded }) => {
    const [hidden, setHidden] = useState(false);
    const [lastScrollY, setLastScrollY] = useState(window.scrollY);

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            if (currentScrollY > lastScrollY && currentScrollY > 50) {
                setHidden(true); // скролл вниз
            } else {
                setHidden(false); // скролл вверх
            }
            setLastScrollY(currentScrollY);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [lastScrollY]);

    return (
        <div className={`bottom-nav ${hidden ? 'hidden' : ''} ${isModalExpanded ? 'hidden' : ''}`}>
            <NavLink to="/messages" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                <MdAddCard className="icon" />
            </NavLink>
            <NavLink to="/followers" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                <FaEdit className="icon" />
            </NavLink>
            <NavLink to="/posts" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                <FaUsers className="icon" />
            </NavLink>
            <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
                <FaRegUserCircle className="icon" />
            </NavLink>
        </div>
    );
};

export default BottomNav;
