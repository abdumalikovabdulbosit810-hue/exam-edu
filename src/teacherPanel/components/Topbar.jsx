import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toggleTheme } from '../features/themeSlice';
import { setSearchQuery } from '../features/groupsSlice';
import { Search, Moon, Sun, Bell, ChevronLeft, Plus, ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import i18n from '../i18n';
import AddGroupModal from './AddGroupModal';

const Topbar = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useSelector((state) => state.theme.mode);
  const searchQuery = useSelector((state) => state.groups.searchQuery);

  const [addDropdownOpen, setAddDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const addDropdownRef = useRef(null);
  const langDropdownRef = useRef(null);
  const notificationsRef = useRef(null);

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('language', lng);
    setLangDropdownOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (addDropdownRef.current && !addDropdownRef.current.contains(event.target)) {
        setAddDropdownOpen(false);
      }
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target)) {
        setLangDropdownOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAddGroup = () => {
    setAddDropdownOpen(false);
    setShowAddModal(true);
  };

  return (
    <>
      <div className="h-16 bg-sidebarBg dark:bg-sidebarBgDark border-b border-borderLight dark:border-borderDark flex items-center justify-between px-6 transition-colors duration-200">
        
        <div className="flex items-center gap-4 flex-1">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary/20 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="relative" ref={addDropdownRef}>
            <button
              type="button"
              onClick={() => setAddDropdownOpen((prev) => !prev)}
              className="h-10 px-4 bg-primary text-white rounded-lg flex items-center gap-2 hover:bg-primaryHover transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span className="font-medium">{t('topbar.add')}</span>
              <ChevronDown className={clsx('w-4 h-4 ml-1 transition-transform', addDropdownOpen && 'rotate-180')} />
            </button>

            {addDropdownOpen && (
              <div className="absolute left-0 mt-2 w-52 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                <div className="py-1">
                  <button
                    type="button"
                    onClick={handleAddGroup}
                    className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    {t('modal.addGroupTitle')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddDropdownOpen(false);
                      navigate('/teacher/planned-groups');
                    }}
                    className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    {t('sidebar.plannedGroups')}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="relative max-w-md w-full ml-4">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
              className="block w-full pl-10 pr-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg leading-5 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm transition-colors"
              placeholder={t('topbar.search')}
            />
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="relative" ref={langDropdownRef}>
            <button
              type="button"
              onClick={() => setLangDropdownOpen((prev) => !prev)}
              className="flex items-center gap-1 text-sm font-medium text-textDark dark:text-textLight hover:text-primary transition-colors"
            >
              {i18n.language === 'uz' ? "O'zbekcha" : i18n.language === 'ru' ? 'Русский' : 'English'}
              <ChevronDown className={clsx('w-4 h-4 transition-transform', langDropdownOpen && 'rotate-180')} />
            </button>

            {langDropdownOpen && (
              <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                <div className="py-1">
                  <button type="button" onClick={() => changeLanguage('uz')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">O'zbekcha</button>
                  <button type="button" onClick={() => changeLanguage('ru')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">Русский</button>
                  <button type="button" onClick={() => changeLanguage('en')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">English</button>
                </div>
              </div>
            )}
          </div>

          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              onClick={() => setNotificationsOpen((prev) => !prev)}
              className="text-gray-500 dark:text-gray-400 hover:text-primary transition-colors"
            >
              <Bell className="w-5 h-5" />
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 p-4">
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center">{t('topbar.noNotifications')}</p>
              </div>
            )}
          </div>

          <button 
            type="button"
            onClick={() => dispatch(toggleTheme())}
            className="text-gray-500 dark:text-gray-400 hover:text-primary transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => navigate('/teacher/profile')}
            className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-medium text-sm shadow-sm hover:opacity-90 transition-opacity"
          >
            T
          </button>
        </div>
      </div>

      <AddGroupModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} />
    </>
  );
};

export default Topbar;
