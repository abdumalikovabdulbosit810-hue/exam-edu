import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Layers, User, ChevronUp } from 'lucide-react';
import clsx from 'clsx';

const Sidebar = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const isGroupsSection = location.pathname.includes('/groups') || location.pathname.includes('/planned-groups');
  const [groupsOpen, setGroupsOpen] = useState(true);

  useEffect(() => {
    if (isGroupsSection) {
      setGroupsOpen(true);
    }
  }, [isGroupsSection]);

  return (
    <div className="w-64 h-full bg-sidebarBg dark:bg-sidebarBgDark border-r border-borderLight dark:border-borderDark flex flex-col transition-colors duration-200">
      <div className="h-16 flex items-center px-6 border-b border-borderLight dark:border-borderDark">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-cyan-100 rounded-md flex items-center justify-center text-cyan-600 font-bold text-xl">
            N
          </div>
          <span className="text-xl font-bold text-textDark dark:text-textLight tracking-tight">NajotEdu</span>
        </div>
      </div>
      
      <div className="flex-1 py-4 flex flex-col gap-1 px-3">
        <div className="mb-2">
          <button
            type="button"
            onClick={() => setGroupsOpen((prev) => !prev)}
            className="w-full flex items-center justify-between px-3 py-2 text-textDark dark:text-textLight hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <div className="flex items-center gap-3">
              <Layers className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              <span className="font-medium">{t('sidebar.groups')}</span>
            </div>
            <ChevronUp
              className={clsx(
                'w-4 h-4 text-gray-400 transition-transform duration-200',
                !groupsOpen && 'rotate-180'
              )}
            />
          </button>
          
          {groupsOpen && (
            <div className="ml-10 mt-1 flex flex-col gap-1">
              <NavLink 
                to="/teacher/groups"
                className={({ isActive }) => clsx(
                  'py-2 px-3 rounded-lg text-sm font-medium transition-colors',
                  isActive 
                    ? 'bg-primary text-white' 
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                )}
              >
                {t('sidebar.groups')}
              </NavLink>
              <NavLink 
                to="/teacher/planned-groups"
                className={({ isActive }) => clsx(
                  'py-2 px-3 rounded-lg text-sm font-medium transition-colors',
                  isActive 
                    ? 'bg-primary text-white' 
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                )}
              >
                {t('sidebar.plannedGroups')}
              </NavLink>
            </div>
          )}
        </div>

        <NavLink 
          to="/teacher/profile"
          className={({ isActive }) => clsx(
            'flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors',
            isActive 
              ? 'bg-primary text-white' 
              : 'text-textDark dark:text-textLight hover:bg-gray-100 dark:hover:bg-gray-800'
          )}
        >
          {({ isActive }) => (
            <>
              <User className={clsx('w-5 h-5', isActive ? 'text-white' : 'text-gray-500 dark:text-gray-400')} />
              <span>{t('sidebar.profile')}</span>
            </>
          )}
        </NavLink>
      </div>
    </div>
  );
};

export default Sidebar;
