// src/components/pages/Posts.jsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import '../../cssPages/Posts.scss';
import ScrollToTop from '../Buttons/ScrollToTop';
import FloatingButton from '../PostsPage/FloatingButton';
import ProfileService from '../../api/Services/ProfileService';
import TagsPost from '../PostsPage/TagsPost';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { API_BASE_URL } from '../../api/config';
import calculateProfileCompletion from '../../utils/calculateProfileCompletion';
/* ✨ библиотека, достающая цвета из <img> (npm i color-thief-browser) */
import ColorThief from 'color-thief-browser';
import TELEGRAM_ID from '../../api/telegramId';

const Posts = ({ toggleModal }) => {
  /* ---------------- state ---------------- */
  const [projects, setProjects] = useState([]);
  const [extendedProjects, setExtendedProjects] = useState([]);      // клоны для бесконечной карусели
  const [currentIndex, setCurrentIndex] = useState(1);
  const [isModalExpanded, setIsModalExpanded] = useState(false);
  const [isSwipeBlocked, setIsSwipeBlocked] = useState(false);
  const [showArrows, setShowArrows] = useState(true);
  const [completion, setCompletion] = useState(0);
  /* ✨ id → готовый linear-gradient, чтобы не пересчитывать */
  const [bgMap, setBgMap] = useState({});

  /* ---------------- refs ---------------- */
  const containerRef = useRef(null);
  const isTransitioning = useRef(false);
  const touchStartX = useRef(0);
  const arrowTimeout = useRef(null);
  useEffect(() => {
    const fetchProfileCompletion = async () => {
      try {
        const profile = await ProfileService.getProfileByTelegramId(TELEGRAM_ID);
        const draft = JSON.parse(localStorage.getItem(`pendingProfile_${TELEGRAM_ID}`)) || {};

        const combined = {
          ...profile,
          ...draft,
          direction: draft.direction ?? profile.direction ?? draft.program ?? profile.program ?? draft.major ?? profile.major ?? '',
          statusShort: draft.shortStatus ?? profile.statusShort ?? '',
          statusLong: draft.longStatus ?? profile.statusLong ?? [],
          description: draft.description ?? profile.description,
          tags: draft.tags?.length ? draft.tags : profile.tags,
          links: draft.links?.length ? [...profile.links, ...draft.links] : profile.links,
          experiences: draft.experiences?.length ? [...profile.experiences, ...draft.experiences] : profile.experiences,
        };

        const computed = calculateProfileCompletion(combined);
        setCompletion(computed);
      } catch (err) {
        console.error('Ошибка при подсчёте заполненности профиля:', err);
      }
    };

    fetchProfileCompletion();
  }, []);

  /* ---------------- загрузка проектов ---------------- */
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await ProfileService.getAllProjects();
        const approved = data.filter(p => p.status === 'одобрен');
        setProjects(approved);
        setExtendedProjects([
          approved[approved.length - 1],
          ...approved,
          approved[0],
        ]);
      } catch (err) {
        console.error('Ошибка при получении проектов:', err);
      }
    };
    fetchProjects();
  }, []);

  /* ---------------- функция для цвета ---------------- */
  const handleImgLoad = useCallback((e, id) => {
    /* если уже есть — ничего не делаем */
    if (bgMap[id]) return;

    try {
      const thief = new ColorThief();
      /** sometimes CORS, svg, etc — просто молча пропускаем */
      const palette = thief.getPalette(e.target, 2);
      const [c1, c2] = palette;
      const gradient =
        `linear-gradient(180deg,
          rgba(${c1[0]},${c1[1]},${c1[2]},0.90) 0%,
          rgba(${c2[0]},${c2[1]},${c2[2]},0.60) 100%)`;

      setBgMap(prev => ({ ...prev, [id]: gradient }));
    } catch { /* ignore */ }
  }, [bgMap]);

  /* ---------------- управление каруселью ---------------- */
  const handleTransitionEnd = () => {
    isTransitioning.current = false;
    if (currentIndex === 0) {
      containerRef.current.style.transition = 'none';
      setCurrentIndex(projects.length);
      containerRef.current.style.transform = `translateX(-${projects.length * 100}%)`;
    } else if (currentIndex === projects.length + 1) {
      containerRef.current.style.transition = 'none';
      setCurrentIndex(1);
      containerRef.current.style.transform = 'translateX(-100%)';
    }
  };

  useEffect(() => {
    if (!containerRef.current || projects.length === 0) return;
    if (currentIndex === 0 || currentIndex === projects.length + 1) return;

    containerRef.current.style.transition = 'transform 0.5s cubic-bezier(0.4,0,0.2,1)';
    containerRef.current.style.transform = `translateX(-${currentIndex * 100}%)`;
  }, [currentIndex, projects]);

  const handleSwipe = direction => {
    if (isTransitioning.current || isSwipeBlocked) return;
    isTransitioning.current = true;
    if (direction === 'left') setCurrentIndex(prev => prev + 1);
    if (direction === 'right') setCurrentIndex(prev => prev - 1);
  };

  const handleTouchStart = e => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchEnd = e => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50) handleSwipe('left');
    if (diff < -50) handleSwipe('right');
  };

  const getRealProject = () => {
    if (currentIndex === 0) return projects[projects.length - 1];
    if (currentIndex === projects.length + 1) return projects[0];
    return projects[currentIndex - 1];
  };


  useEffect(() => {
    // Блокируем скролл всей страницы при открытом модальном окне
    if (isModalExpanded || projects.length > 0) {
      document.body.style.overflow = 'hidden';
      document.body.style.touchAction = 'none'; // блокирует вертикальный свайп на iOS
    } else {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    };
  }, [isModalExpanded, projects.length]);
  /* ---------------- UI ---------------- */


  return (
    <div
      className="posts-container-horizontal"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* стрелки */}
      {!isSwipeBlocked && (
        <>
          <div className="scroll-arrow left" onClick={() => handleSwipe('right')}><ChevronLeft size={20} /></div>
          <div className="scroll-arrow right" onClick={() => handleSwipe('left')} ><ChevronRight size={20} /></div>
        </>
      )}

      {/* если проектов нет */}
      {projects.length === 0 ? (
        <>
          <div className="no-projects-message"><p>Пока нет опубликованных проектов</p></div>
          <FloatingButton completion={completion} />

        </>
      ) : (
        <div
          className="posts-wrapper"
          ref={containerRef}
          style={{
            width: `${extendedProjects.length * 100}%`,
            display: 'flex',
            transform: `translateX(-${currentIndex * 100}%)`,
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {extendedProjects.map((project, idx) => {
            const isActive = idx === currentIndex;
            const isVertical = project.image?.includes('foto/1.png');
            const bgStyle = bgMap[project.id] ? { background: bgMap[project.id] } : {};

            return (
              <div key={idx} className="post-horizontal" style={bgStyle}>
                <FloatingButton completion={completion} />


                {/* обложка */}
                <img
                  src={project.coverImage?.startsWith('http')
                    ? project.coverImage
                    : `${API_BASE_URL}${project.coverImage}`
                  }
                  alt="Project Cover"
                  className={`post-image-horizontal ${isVertical ? 'vertical' : ''}`}
                  crossOrigin="anonymous"
                  onLoad={e => handleImgLoad(e, project.id)}
                />

                {/* подписи */}
                <div className="post-content-horizontal">
                  <h1>{project.name}</h1>
                  <TagsPost tags={(project.tags || []).map(t => t.tagName)} />
                </div>

                {/* модальное раскрытие */}
                {isActive && (
                  <ScrollToTop
                    project={getRealProject()}
                    onExpandChange={exp => {
                      setIsModalExpanded(exp);
                      setIsSwipeBlocked(exp);
                      toggleModal(exp);
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Posts;
