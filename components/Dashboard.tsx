
import React from 'react';
import { Appointment, Patient, ViewState, User, UserRole } from '../types';
import { Users, Calendar, Clock, TrendingUp, Baby, FileText, Home, AlertCircle } from 'lucide-react';

interface DashboardProps {
  appointments: Appointment[];
  patients: Patient[];
  currentUser: User;
  selectedChildId?: string | null;
  onChangeView: (view: ViewState) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ appointments, patients, currentUser, selectedChildId, onChangeView }) => {
  const today = new Date().toISOString().split('T')[0];
  
  // Filtering Logic
  let myAppointments = appointments;
  let myPatients = patients;

  if (currentUser.role === UserRole.PARENT) {
      if (selectedChildId) {
        myAppointments = appointments.filter(a => a.patientId === selectedChildId);
      } else {
        myAppointments = [];
      }
  } else if (currentUser.role === UserRole.THERAPIST) {
      myAppointments = appointments.filter(a => a.therapistId === currentUser.id);
  }

  const todayAppointments = myAppointments.filter(a => a.date === today && a.status !== 'CANCELLED');
  const completedToday = todayAppointments.filter(a => a.status === 'COMPLETED').length;
  
  // Upcoming: From today onwards, STATUS IS SCHEDULED
  const upcomingAppointments = myAppointments
    .filter(a => a.date >= today && a.status === 'SCHEDULED')
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .slice(0, 3);

  // History: ONLY COMPLETED appointments (regardless of date, though usually past)
  const historyAppointments = myAppointments
    .filter(a => a.status === 'COMPLETED')
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)); // Newest first

  const getTherapistName = (id: string) => {
      // Assuming MOCK_USERS is imported or passed, but for now we don't have MOCK_USERS prop here directly. 
      // In a real app we would look this up from a users list prop.
      // For dashboard display, we might skip the name if not available or just show ID.
      // However, appointments usually don't store the full name.
      // Let's assume for dashboard simplicity we assume the user context or keep it simple.
      return "Terapeuta"; 
  };

  if (currentUser.role === UserRole.PARENT) {
      return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Dzień dobry, {currentUser.name}!</h2>
                <p className="text-gray-500">Panel Rodzica - informacje o terapii.</p>
            </div>

            {!selectedChildId && (
                 <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-yellow-800 flex items-center gap-3">
                     <AlertCircle size={24} />
                     Wybierz dziecko z menu u góry, aby zobaczyć szczegóły.
                 </div>
            )}

            {selectedChildId && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Card 1: Next Visit */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                                <Calendar size={20} className="text-brand-500" />
                                Najbliższa wizyta
                            </h3>
                            {upcomingAppointments.length > 0 ? (
                                <div>
                                    <div className="text-4xl font-bold text-brand-600 mb-2">
                                        {new Date(upcomingAppointments[0].date).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' })}
                                    </div>
                                    <div className="text-xl text-gray-700 flex items-center gap-2">
                                        <Clock size={20} />
                                        {upcomingAppointments[0].time}
                                        <span className="text-sm text-gray-500">({upcomingAppointments[0].duration} min)</span>
                                    </div>
                                    <div className="mt-4 inline-block bg-brand-50 text-brand-700 px-3 py-1 rounded-lg text-sm font-medium">
                                        {upcomingAppointments[0].type === 'THERAPY' ? 'Terapia' : 'Konsultacja'}
                                    </div>
                                </div>
                            ) : (
                                <p className="text-gray-500 py-4">Brak zaplanowanych wizyt w najbliższym czasie.</p>
                            )}
                        </div>

                        {/* Card 2: Stats */}
                         <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
                            <div className="relative z-10">
                                <h3 className="font-bold text-xl mb-2">Twoje postępy</h3>
                                <p className="text-blue-100 mb-6 text-sm">Każda wizyta przybliża do celu.</p>
                                <div className="text-3xl font-bold">{historyAppointments.length}</div>
                                <div className="text-sm text-blue-100">Odbytych wizyt łącznie</div>
                            </div>
                            <Baby className="absolute right-[-20px] bottom-[-20px] opacity-20 w-40 h-40" />
                        </div>
                    </div>

                    {/* History & Notes Section */}
                    <div className="mt-8">
                        <h3 className="font-bold text-gray-800 text-xl mb-4 flex items-center gap-2">
                            <FileText className="text-brand-600" />
                            Historia Wizyt i Zalecenia
                        </h3>
                        
                        <div className="space-y-4">
                            {historyAppointments.length > 0 ? (
                                historyAppointments.map(apt => (
                                    <div key={apt.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                                        <div className="bg-gray-50 p-4 border-b border-gray-100 flex justify-between items-center">
                                            <div className="flex items-center gap-3">
                                                <span className="font-bold text-gray-800">
                                                    {new Date(apt.date).toLocaleDateString('pl-PL', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                                </span>
                                                <span className="text-sm text-gray-500 flex items-center gap-1">
                                                    <Clock size={14} /> {apt.time}
                                                </span>
                                            </div>
                                            <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded border border-green-200">
                                                ZAKOŃCZONA
                                            </span>
                                        </div>
                                        
                                        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {/* Summary Section */}
                                            <div className="space-y-2">
                                                <h4 className="text-sm font-bold text-blue-700 uppercase tracking-wide flex items-center gap-2">
                                                    <FileText size={14} /> Przebieg wizyty
                                                </h4>
                                                <div className="bg-blue-50/50 p-3 rounded-lg border border-blue-100 text-sm text-gray-700 min-h-[80px]">
                                                    {apt.notes?.summary || <span className="text-gray-400 italic">Brak opisu przebiegu wizyty.</span>}
                                                </div>
                                            </div>

                                            {/* Homework Section */}
                                            <div className="space-y-2">
                                                <h4 className="text-sm font-bold text-green-700 uppercase tracking-wide flex items-center gap-2">
                                                    <Home size={14} /> Zadania do domu
                                                </h4>
                                                <div className="bg-green-50/50 p-3 rounded-lg border border-green-100 text-sm text-gray-700 min-h-[80px]">
                                                    {apt.notes?.homework || <span className="text-gray-400 italic">Brak zadań domowych.</span>}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-10 bg-white rounded-xl border border-gray-100 text-gray-500">
                                    <FileText size={48} className="mx-auto mb-2 opacity-20" />
                                    <p>Brak historii odbytych wizyt.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
      );
  }

  // Default Dashboard for Staff (Admin/Therapist)
  return (
    <div className="space-y-6">
      <div>
          <h2 className="text-2xl font-bold text-gray-800">Dzień dobry!</h2>
          <p className="text-gray-500">
            {currentUser.role === UserRole.ADMIN 
             ? 'Panel Administratora' 
             : 'Twój panel terapeuty'}
          </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-4 bg-blue-50 text-blue-600 rounded-xl">
             <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Moi Pacjenci</p>
            <p className="text-3xl font-bold text-gray-800">{myPatients.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-4 bg-brand-50 text-brand-600 rounded-xl">
             <Calendar size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Wizyty Dziś (Moje)</p>
            <p className="text-3xl font-bold text-gray-800">{completedToday} <span className="text-base font-normal text-gray-400">/ {todayAppointments.length}</span></p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-4 bg-purple-50 text-purple-600 rounded-xl">
             <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Skuteczność</p>
            <p className="text-3xl font-bold text-gray-800">94%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1">
         <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-lg text-gray-800">Najbliższe wizyty</h3>
                <button onClick={() => onChangeView(ViewState.CALENDAR)} className="text-sm text-brand-600 font-medium hover:underline">Zobacz kalendarz</button>
            </div>
            <div className="space-y-4">
                {upcomingAppointments.length === 0 ? (
                    <p className="text-gray-400 text-center py-4">Brak nadchodzących wizyt.</p>
                ) : (
                    upcomingAppointments.map(apt => {
                        const p = patients.find(pat => pat.id === apt.patientId);
                        return (
                            <div key={apt.id} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors border border-gray-50">
                                <div className="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold">
                                    {p ? p.firstName[0] : '?'}
                                </div>
                                <div className="flex-1">
                                    <p className="font-bold text-gray-800">{p?.firstName} {p?.lastName}</p>
                                    <p className="text-sm text-gray-500 flex items-center gap-1">
                                        <Clock size={12} /> {apt.date === today ? 'Dziś' : apt.date}, {apt.time}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className="text-xs font-medium px-2 py-1 bg-gray-100 rounded text-gray-600">
                                        {apt.type === 'THERAPY' ? 'Terapia' : 'Konsultacja'}
                                    </span>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
         </div>
      </div>
    </div>
  );
};
