
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { CalendarView } from './components/CalendarView';
import { PatientsView } from './components/PatientsView';
import { LoginView } from './components/LoginView';
import { ViewState, Patient, Appointment, User, UserRole } from './types';
import { getPatients, savePatients, getAppointments, saveAppointments } from './services/storageService';
import { Menu, Baby } from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // For Parents only
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const patientsData = await getPatients();
      const appointmentsData = await getAppointments();
      setPatients(patientsData);
      setAppointments(appointmentsData);
    };
    loadData();
  }, []);

  // Effect to set default child for parent
  useEffect(() => {
      if (currentUser?.role === UserRole.PARENT && currentUser.childrenIds && currentUser.childrenIds.length > 0) {
          setSelectedChildId(currentUser.childrenIds[0]);
      }
  }, [currentUser]);

  const handleAddPatient = (patient: Omit<Patient, 'id' | 'createdAt'>) => {
    const newPatient: Patient = {
      ...patient,
      id: Date.now().toString(),
      createdAt: Date.now()
    };
    const updated = [...patients, newPatient];
    setPatients(updated);
    savePatients(updated);
  };

  const handleUpdatePatient = (updatedPatient: Patient) => {
    const updatedList = patients.map(p => p.id === updatedPatient.id ? updatedPatient : p);
    setPatients(updatedList);
    savePatients(updatedList);
  };

  const handleDeletePatient = (id: string) => {
      if(confirm("Czy na pewno chcesz usunąć pacjenta? Wszystkie wizyty zostaną zachowane, ale bez powiązania.")) {
          const updated = patients.filter(p => p.id !== id);
          setPatients(updated);
          savePatients(updated);
      }
  };

  const handleAddAppointment = (apt: Omit<Appointment, 'id'>) => {
    const newApt: Appointment = {
      ...apt,
      id: Date.now().toString()
    };
    const updated = [...appointments, newApt];
    setAppointments(updated);
    saveAppointments(updated);
  };

  const handleUpdateAppointment = (updatedApt: Appointment) => {
      const updated = appointments.map(a => a.id === updatedApt.id ? updatedApt : a);
      setAppointments(updated);
      saveAppointments(updated);
  };

  const handleStatusChange = (id: string, status: Appointment['status']) => {
      const updated = appointments.map(a => a.id === id ? { ...a, status } : a);
      setAppointments(updated);
      saveAppointments(updated);
  };

  if (!currentUser) {
      return <LoginView onLogin={setCurrentUser} />;
  }

  const renderContent = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return (
            <Dashboard 
                appointments={appointments} 
                patients={patients} 
                currentUser={currentUser}
                selectedChildId={selectedChildId}
                onChangeView={setCurrentView} 
            />
        );
      case ViewState.CALENDAR:
        return (
            <CalendarView 
                appointments={appointments} 
                patients={patients} 
                currentUser={currentUser}
                selectedChildId={selectedChildId}
                onAddAppointment={handleAddAppointment} 
                onUpdateAppointment={handleUpdateAppointment}
                onStatusChange={handleStatusChange} 
            />
        );
      case ViewState.PATIENTS:
        // Parents generally shouldn't access this view via menu, but safe guard here
        if (currentUser.role === UserRole.PARENT) return <div>Brak dostępu</div>;
        return (
            <PatientsView 
                patients={patients} 
                appointments={appointments}
                currentUser={currentUser}
                onAddPatient={handleAddPatient} 
                onUpdatePatient={handleUpdatePatient}
                onDeletePatient={handleDeletePatient} 
            />
        );
      case ViewState.SETTINGS:
        return <div className="p-10 text-center text-gray-500">Ustawienia - w budowie</div>;
      default:
        return <div>Widok nieznany</div>;
    }
  };

  const parentChildren = currentUser.role === UserRole.PARENT 
      ? patients.filter(p => currentUser.childrenIds?.includes(p.id))
      : [];

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Desktop Sidebar */}
      <Sidebar 
        currentView={currentView} 
        onChangeView={(v) => { setCurrentView(v); setIsMobileMenuOpen(false); }} 
        user={currentUser}
        onLogout={() => setCurrentUser(null)}
      />
      
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
          <div className="fixed inset-0 z-20 bg-gray-800/50 md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
              <div className="w-64 bg-white h-full shadow-xl" onClick={e => e.stopPropagation()}>
                <Sidebar 
                    currentView={currentView} 
                    onChangeView={(v) => { setCurrentView(v); setIsMobileMenuOpen(false); }}
                    user={currentUser}
                    onLogout={() => setCurrentUser(null)}
                />
              </div>
          </div>
      )}

      <div className="flex-1 md:ml-64 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <div className="bg-white p-4 border-b border-gray-200 flex items-center justify-between">
             <div className="flex items-center gap-3">
                <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden p-2 text-gray-600 bg-gray-100 rounded-lg">
                    <Menu size={24} />
                </button>
                <span className="font-bold text-lg text-brand-700 md:hidden">LogoManager</span>
                
                {/* Parent Child Selector */}
                {currentUser.role === UserRole.PARENT && parentChildren.length > 0 && (
                    <div className="flex items-center gap-2 ml-2 md:ml-0">
                        <div className="hidden sm:block text-sm text-gray-500">Wybierz dziecko:</div>
                        <div className="relative">
                             <Baby size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-500"/>
                             <select 
                                value={selectedChildId || ''} 
                                onChange={(e) => setSelectedChildId(e.target.value)}
                                className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-brand-500 outline-none bg-gray-50"
                             >
                                {parentChildren.map(child => (
                                    <option key={child.id} value={child.id}>{child.firstName}</option>
                                ))}
                             </select>
                        </div>
                    </div>
                )}
             </div>
             
             {/* User Info for Desktop (simplified here as sidebar handles it, but header can have alerts/etc) */}
             <div className="hidden md:flex items-center gap-4">
                <span className="text-sm text-gray-500">
                    Zalogowano jako: <span className="font-bold text-gray-700">{currentUser.name}</span>
                </span>
             </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
            <div className="max-w-6xl mx-auto h-full">
                {renderContent()}
            </div>
        </main>
      </div>
    </div>
  );
};

export default App;
