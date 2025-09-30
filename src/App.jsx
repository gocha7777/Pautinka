// src/App.js
import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import BottomNav from '../components/Buttons/BottomNav';
import Messages from '../components/pages/Messages';
import Followers from '../components/pages/Followers'; // Убедитесь, что мы импортируем этот компонент
import Posts from '../components/pages/Posts';
import Profile from '../components/pages/Profile';
import Blog from '../components/pages/Blog';
import AddTag from '../components/ProfileEdit/AddTag';
import EditAboutMe from '../components/ProfileEdit/EditAboutMe';
import EditStatus from '../components/ProfileEdit/EditStatus';
import EditLink from '../components/ProfileEdit/EditLink';
import EditExperiences from '../components/ProfileEdit/EditExperiences';
import EditExperienceNew from '../components/ProfileEdit/EditExperienceNew';
import Moderation1 from '../components/ProfileEdit/Moderation1';
import ModerationPage from '../components/pages/ModerationPage';
import AddLink from '../components/ProfileEdit/AddLink';
import JobPage from '../components/PostsPage/JobPage';
import ApplicationForm from '../components/PostsPage/ApplicationForm';
import CreateProject from '../components/PostsPage/Create/CreateProject';
import CreateProjectPage from '../components/PostsPage/Create/CreateProjectPage';
import VacancyForm from '../components/PostsPage/VacancyForm';
import AllApplications from '../components/PostsPage/ProjectApplications';
import ApplicationView from '../components/PostsPage/ApplicationView';
import AddParticipantsPage from '../components/PostsPage/AddParticipantsPage';
import PublicProfile from '../components/User/PublicProfile';
import UserLinksPage from '../components/User/UserLinksPage';
import { ProfileProvider } from '../context/ProfileContext';
import './App.css';
import ProjectDetailsPage from '../components/PostsPage/ProjectDetailsPage';
import MyApplications from '../components/PostsPage/MyApplications';

const AppWrapper = () => {
  const location = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const pagesWithBottomNav = [
    '/messages',
    '/followers',
    '/posts',
    '/blog',
    '/moderation',
    '/',
  ];

  const shouldShowBottomNav = pagesWithBottomNav.some((path) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`)
  );

  const toggleModal = (isOpen) => {
    setIsModalOpen(isOpen);
  };

  const shouldHideNav = isModalOpen;  // Hide nav when modal is open

  return (
    <div className="app">
      <div className="content">
        <Routes>
          <Route path="/messages" element={<Messages />} />
          <Route path="/followers" element={<Followers toggleModal={toggleModal} />} />
          <Route path="/posts" element={<Posts toggleModal={toggleModal} />} />
          <Route path="/" element={<Profile />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/profile/add-tag" element={<AddTag />} />
          <Route path="/profile/edit-about-me" element={<EditAboutMe />} />
          <Route path="/profile/edit-status" element={<EditStatus />} />
          <Route path="/profile/edit-links" element={<EditLink />} />
          <Route path="/profile/edit-link/:id" element={<EditLink />} />
          <Route path="/profile/edit-experience" element={<EditExperiences />} />
          <Route path="/profile/edit-experience/new" element={<EditExperienceNew />} />
          <Route path="/profile/moderation" element={<Moderation1 />} />
          <Route path="/moderation" element={<ModerationPage />} />
          <Route path="/profile/add-link" element={<AddLink />} />
          <Route path="/vacancy/:projectId/:vacancyId" element={<JobPage />} />
          <Route path="/project/:projectId/applications" element={<AllApplications />} />
          <Route path="/application/:projectId/:vacancyId/:telegramId" element={<ApplicationView />} />
          <Route path="/createproject" element={<CreateProject />} />
          <Route path="/createprojectpage" element={<CreateProjectPage toggleModal={toggleModal} />} />
          <Route path="/add-participants" element={<AddParticipantsPage />} />
          <Route path="/applicationform/:projectId/:vacancyId" element={<ApplicationForm />} />
          <Route path="/user/:id" element={<PublicProfile />} />
          <Route path="/user/:id/links" element={<UserLinksPage />} />
          <Route path="/vacancyform" element={<VacancyForm />} />
          <Route path="/myapplications" element={<MyApplications />} />
          <Route path="/project/:projectId/details" element={<ProjectDetailsPage />} />
        </Routes>
      </div>
      {/* Скрываем меню навигации, если модальное окно открыто */}
      {!shouldHideNav && shouldShowBottomNav && <BottomNav isModalExpanded={isModalOpen} />}
    </div>
  );
};

const App = () => {
  return (
    <ProfileProvider>
      <Router>
        <AppWrapper />
      </Router>
    </ProfileProvider>
  );
};

export default App;
