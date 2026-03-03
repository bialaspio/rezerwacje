
import React from 'react';
import { ViewState, User, UserRole } from '../types';
import { LayoutDashboard, Calendar, Users, Settings, LogOut } from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  user: User;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, user, onLogout }) => {
  
  const getMenuItems = () => {
    const items = [
      { id: ViewState.DASHBOARD, label: 'Pulpit', icon: LayoutDashboard },
      { id: ViewState.CALENDAR, label: 'Kalendarz Wizyt', icon: Calendar },
    ];

    // Parents don't see Patients list (they see their kids in dropdown)
    if (user.role !== UserRole.PARENT) {
        items.push({ id: ViewState.PATIENTS, label: 'Pacjenci', icon: Users });
    }

    return items;
  };

  const menuItems = getMenuItems();

  return (
    <div className="w-64 bg-white h-screen border-r border-gray-200 flex flex-col hidden md:flex fixed left-0 top-0 z-10">
      <div className="p-6 flex items-center gap-3 border-b border-gray-100">
        <img 
            src="img/logo_davinci.png" 
            alt="Logo" 
            className="w-8 h-8 object-contain" 
        />
        <span className="font-bold text-xl text-gray-800">LogoManager</span>
      </div>

      <div className="px-6 py-4">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Menu</div>
          <nav className="space-y-1">
            {menuItems.map((item) => (
            <button
                key={item.id}
                onClick={() => onChangeView(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                currentView === item.id
                    ? 'bg-brand-50 text-brand-700 font-medium shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
            >
                <item.icon size={20} className={currentView === item.id ? 'text-brand-600' : 'text-gray-400'} />
                {item.label}
            </button>
            ))}
          </nav>
      </div>

      <div className="mt-auto p-4 border-t border-gray-100">
        {user.role !== UserRole.PARENT && (
            <button
            onClick={() => onChangeView(ViewState.SETTINGS)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors mb-2 ${
                currentView === ViewState.SETTINGS
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-600 hover:bg-gray-50'
            }`}
            >
            <Settings size={20} />
            <span>Ustawienia</span>
            </button>
        )}
        
        <div className="pt-4 border-t border-gray-100">
             <div className="flex items-center gap-3 px-2 mb-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                    user.role === UserRole.ADMIN ? 'bg-purple-500' : user.role === UserRole.THERAPIST ? 'bg-blue-500' : 'bg-green-500'
                }`}>
                    {user.name.charAt(0)}
                </div>
                <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                    <p className="text-xs text-gray-500 truncate">
                        {user.role === UserRole.ADMIN ? 'Administrator' : 
                         user.role === UserRole.THERAPIST ? 'Terapeuta' : 'Rodzic'}
                    </p>
                </div>
            </div>
            <button 
                onClick={onLogout}
                className="w-full flex items-center gap-2 text-red-500 hover:bg-red-50 px-2 py-2 rounded-lg text-sm transition-colors"
            >
                <LogOut size={16} />
                Wyloguj się
            </button>
        </div>
      </div>
    </div>
  );
};
