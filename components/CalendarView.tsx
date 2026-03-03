
import React, { useState, useRef, useEffect } from 'react';
import { Appointment, Patient, User, UserRole } from '../types';
import { Calendar as CalendarIcon, Clock, User as UserIcon, Plus, X, CheckCircle, AlertCircle, Lock, FileText, Home, Pencil, Users, Music, ChevronLeft, ChevronRight, UserPlus, Search, ChevronDown } from 'lucide-react';
import { MOCK_USERS } from '../services/storageService';

interface CalendarViewProps {
  appointments: Appointment[];
  patients: Patient[];
  currentUser: User;
  selectedChildId?: string | null;
  onAddAppointment: (apt: Omit<Appointment, 'id'>) => void;
  onUpdateAppointment: (apt: Appointment) => void;
  onStatusChange: (id: string, status: Appointment['status']) => void;
}

interface GroupedAppointment {
    main: Appointment;
    group: Appointment[];
    isTomatisGroup: boolean;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ 
    appointments, 
    patients, 
    currentUser, 
    selectedChildId,
    onAddAppointment, 
    onUpdateAppointment,
    onStatusChange 
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showModal, setShowModal] = useState(false);
  const [editingAppointmentId, setEditingAppointmentId] = useState<string | null>(null);
  
  // State for Patient Combobox
  const [patientSearchTerm, setPatientSearchTerm] = useState('');
  const [showPatientList, setShowPatientList] = useState(false);
  const patientListRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
      patientId: '',
      therapistId: '', // Added for Admin selection
      time: '10:00',
      duration: '45',
      type: 'THERAPY',
      internalNotes: '',
      summaryNotes: '',
      homeworkNotes: ''
  });

  // Close patient dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (patientListRef.current && !patientListRef.current.contains(event.target as Node)) {
        setShowPatientList(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Permission Check: Can user add/manage appointments?
  const canManage = currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.THERAPIST;
  const isStaff = currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.THERAPIST;
  const isAdmin = currentUser.role === UserRole.ADMIN;

  // Change date helper
  const handleChangeDate = (daysToAdd: number) => {
      const d = new Date(selectedDate);
      d.setDate(d.getDate() + daysToAdd);
      setSelectedDate(d.toISOString().split('T')[0]);
  };

  // Generate date strip centered around selectedDate (-2 to +2 days)
  const days = [-2, -1, 0, 1, 2].map(offset => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + offset);
    return d.toISOString().split('T')[0];
  });

  // Filter Logic
  let displayAppointments = appointments.filter(a => a.date === selectedDate);

  if (currentUser.role === UserRole.PARENT) {
      // Parents only see appointments for the selected child
      if (selectedChildId) {
          displayAppointments = displayAppointments.filter(a => a.patientId === selectedChildId);
      } else {
          // Fallback
          displayAppointments = []; 
      }
  } 
  // Therapists and Admins see ALL appointments for context

  displayAppointments.sort((a,b) => a.time.localeCompare(b.time));

  // --- GROUPING LOGIC FOR TOMATIS ---
  const groupedAppointments: GroupedAppointment[] = [];
  
  displayAppointments.forEach(apt => {
      const isTomatis = apt.therapistId === 'therapist_tomatis' && apt.type === 'THERAPY';
      
      if (isTomatis) {
          // Check if a group for this time already exists
          const existingGroup = groupedAppointments.find(g => 
              g.isTomatisGroup && 
              g.main.time === apt.time
          );

          if (existingGroup) {
              existingGroup.group.push(apt);
          } else {
              groupedAppointments.push({
                  main: apt,
                  group: [apt],
                  isTomatisGroup: true
              });
          }
      } else {
          // Standard individual appointment
          groupedAppointments.push({
              main: apt,
              group: [apt],
              isTomatisGroup: false
          });
      }
  });

  const getPatientName = (id: string) => {
      const p = patients.find(pat => pat.id === id);
      return p ? `${p.firstName} ${p.lastName}` : 'Nieznany pacjent';
  };

  const getTherapistName = (id: string) => {
      const t = MOCK_USERS.find(u => u.id === id);
      return t ? t.name : 'Nieznany terapeuta';
  };

  // Permission Check per Appointment
  const canEditAppointment = (apt: Appointment) => {
      if (currentUser.role === UserRole.ADMIN) return true;
      if (currentUser.role === UserRole.THERAPIST && apt.therapistId === currentUser.id) return true;
      return false;
  };

  // Generate duration options: 30 to 120 min, steps of 5
  const durationOptions: number[] = [];
  for (let i = 30; i <= 120; i += 5) {
      durationOptions.push(i);
  }

  // --- PATIENT SEARCH & SORT LOGIC ---
  const sortedPatients = [...patients].sort((a, b) => 
    a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName)
  );

  const filteredPatients = sortedPatients.filter(p => 
    `${p.lastName} ${p.firstName}`.toLowerCase().includes(patientSearchTerm.toLowerCase())
  );

  const openAddModal = (defaults?: Partial<typeof formData>) => {
    setEditingAppointmentId(null);
    const isTomatisUser = currentUser.id === 'therapist_tomatis';
    
    // Reset patient search
    setPatientSearchTerm('');
    
    setFormData({
        patientId: '',
        therapistId: defaults?.therapistId || (currentUser.role === UserRole.THERAPIST ? currentUser.id : ''),
        time: defaults?.time || '10:00',
        duration: defaults?.duration || (isTomatisUser ? '50' : '45'), // Default 50 for Tomatis, 45 for others
        type: defaults?.type || 'THERAPY',
        internalNotes: '',
        summaryNotes: '',
        homeworkNotes: ''
    });
    setShowModal(true);
  };

  const openEditModal = (apt: Appointment) => {
    setEditingAppointmentId(apt.id);
    
    // Set patient search to current patient name so input isn't empty
    const p = patients.find(pat => pat.id === apt.patientId);
    setPatientSearchTerm(p ? `${p.lastName} ${p.firstName}` : '');

    setFormData({
        patientId: apt.patientId,
        therapistId: apt.therapistId,
        time: apt.time,
        duration: apt.duration.toString(),
        type: apt.type,
        internalNotes: apt.notes?.internal || '',
        summaryNotes: apt.notes?.summary || '',
        homeworkNotes: apt.notes?.homework || ''
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      
      // Basic validation for patient
      if (!formData.patientId) {
          alert('Proszę wybrać pacjenta z listy.');
          return;
      }

      const targetTherapistId = isAdmin ? formData.therapistId : currentUser.id;
      
      // --- 1. PATIENT CONFLICT CHECK ---
      const patientConflict = appointments.find(a =>
          a.date === selectedDate &&
          a.time === formData.time &&
          a.patientId === formData.patientId &&
          a.status !== 'CANCELLED' &&
          a.id !== editingAppointmentId 
      );

      if (patientConflict) {
          alert(`Konflikt harmonogramu: Ten pacjent ma już zaplanowaną wizytę o godzinie ${formData.time} w tym dniu.`);
          return;
      }

      // --- 2. THERAPIST CAPACITY & CONFLICT CHECK ---
      const isTomatisTherapist = targetTherapistId === 'therapist_tomatis';
      const isTherapy = formData.type === 'THERAPY';
      
      let maxCapacity = 1;
      if (isTomatisTherapist && isTherapy) {
          maxCapacity = 4; // Tomatis Therapy allows 4 people
      }

      const existingAtTime = appointments.filter(a => 
          a.date === selectedDate && 
          a.time === formData.time && 
          a.therapistId === targetTherapistId &&
          a.status !== 'CANCELLED' &&
          a.id !== editingAppointmentId 
      );

      if (existingAtTime.length >= maxCapacity) {
          alert(`Ten termin jest już zajęty. Maksymalna liczba osób dla tego typu wizyty u tego terapeuty to: ${maxCapacity}.`);
          return;
      }
      
      const notesPayload = {
        internal: formData.internalNotes,
        summary: formData.summaryNotes,
        homework: formData.homeworkNotes
      };

      if (editingAppointmentId) {
          // Update existing
          const originalApt = appointments.find(a => a.id === editingAppointmentId);
          if (originalApt) {
            onUpdateAppointment({
                ...originalApt,
                patientId: formData.patientId,
                therapistId: targetTherapistId,
                date: selectedDate, // Assumes we only edit for the current day view
                time: formData.time,
                duration: parseInt(formData.duration),
                type: formData.type as any,
                notes: notesPayload
            });
          }
      } else {
          // Create new
          onAddAppointment({
            patientId: formData.patientId,
            therapistId: targetTherapistId,
            date: selectedDate,
            time: formData.time,
            duration: parseInt(formData.duration),
            type: formData.type as any,
            status: 'SCHEDULED',
            notes: notesPayload
          });
      }

      setShowModal(false);
  };

  const availableTherapists = MOCK_USERS.filter(u => u.role === UserRole.THERAPIST || u.role === UserRole.ADMIN);

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-center">
        <div>
            <h2 className="text-2xl font-bold text-gray-800">Harmonogram</h2>
            <p className="text-gray-500 text-sm">
                {currentUser.role === UserRole.PARENT 
                    ? 'Wizyty Twojego dziecka' 
                    : 'Plan wizyt gabinetu'}
            </p>
        </div>
        {canManage && (
            <button 
                onClick={() => openAddModal()}
                className="bg-brand-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-brand-700 transition-colors shadow-sm"
            >
                <Plus size={18} />
                Nowa Wizyta
            </button>
        )}
      </div>

      {/* Date Selector */}
      <div className="flex items-center gap-2">
          <button 
            onClick={() => handleChangeDate(-1)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
          >
              <ChevronLeft size={24} />
          </button>
          
          <div className="flex-1 flex gap-2 overflow-x-auto pb-2 px-2 scrollbar-hide">
            {days.map(date => {
                const d = new Date(date);
                const isSelected = date === selectedDate;
                const dayName = d.toLocaleDateString('pl-PL', { weekday: 'short' });
                const dayNum = d.getDate();
                const isToday = date === new Date().toISOString().split('T')[0];
                
                return (
                    <button
                        key={date}
                        onClick={() => setSelectedDate(date)}
                        className={`flex-1 min-w-[80px] p-3 rounded-xl border text-center transition-all ${
                            isSelected 
                            ? 'bg-brand-600 text-white border-brand-600 shadow-md transform scale-105' 
                            : 'bg-white text-gray-600 border-gray-200 hover:border-brand-300 hover:bg-brand-50'
                        }`}
                    >
                        <span className={`block text-xs uppercase font-medium ${isSelected ? 'opacity-80' : 'text-gray-400'}`}>
                            {isToday ? 'Dziś' : dayName}
                        </span>
                        <span className="block text-2xl font-bold">{dayNum}</span>
                    </button>
                );
            })}
          </div>

          <button 
            onClick={() => handleChangeDate(1)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
          >
              <ChevronRight size={24} />
          </button>
      </div>

      {/* Appointments List */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 overflow-y-auto">
         <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
             <CalendarIcon size={18} /> 
             Wizyty: {new Date(selectedDate).toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })}
         </h3>
         
         {groupedAppointments.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                 <CalendarIcon size={48} className="mb-2 opacity-20" />
                 <p>Brak zaplanowanych wizyt na ten dzień.</p>
             </div>
         ) : (
             <div className="space-y-4">
                 {groupedAppointments.map((groupItem, idx) => {
                     const apt = groupItem.main; 
                     const isEditable = canEditAppointment(apt);
                     const isOtherTherapist = currentUser.role === UserRole.THERAPIST && apt.therapistId !== currentUser.id;
                     const isTomatisGroup = groupItem.isTomatisGroup;

                     const cardBaseClass = isTomatisGroup 
                        ? 'border-purple-500 bg-purple-50/30'
                        : apt.status === 'COMPLETED' ? 'border-green-500 bg-green-50/50' 
                        : apt.status === 'CANCELLED' ? 'border-red-300 bg-red-50/30 opacity-60' 
                        : isOtherTherapist ? 'border-gray-300 bg-gray-50 opacity-80'
                        : 'border-brand-500 bg-white shadow-sm';

                     return (
                        <div key={isTomatisGroup ? `group_${idx}` : apt.id} className={`relative pl-4 border-l-4 rounded-r-xl p-4 transition-all hover:shadow-md border border-gray-100 ${cardBaseClass}`}>
                            <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                                <div className="flex-1 w-full">
                                    {/* Header Row: Time + Title */}
                                    <div className="flex flex-wrap items-center gap-3 text-gray-800 font-bold text-lg mb-2">
                                        <div className="flex items-center gap-2">
                                            <Clock size={18} className="text-gray-400" />
                                            {apt.time}
                                            <span className="text-sm font-normal text-gray-500">({apt.duration} min)</span>
                                        </div>
                                        
                                        {isTomatisGroup && (
                                            <span className="text-xs bg-purple-600 text-white px-3 py-1 rounded-full font-medium flex items-center gap-1 shadow-sm">
                                                <Music size={12} /> Terapia Tomatisa
                                            </span>
                                        )}
                                        
                                        {isOtherTherapist && !isTomatisGroup && (
                                            <span className="text-xs bg-gray-200 px-2 py-0.5 rounded text-gray-600 font-normal flex items-center gap-1">
                                                <Lock size={10} /> Inny terapeuta
                                            </span>
                                        )}

                                        {!isTomatisGroup && (
                                            <>
                                                {apt.status === 'COMPLETED' && <span className="text-green-600 text-xs font-bold uppercase border border-green-200 px-2 py-1 rounded bg-green-50">Odbyte</span>}
                                                {apt.status === 'CANCELLED' && <span className="text-red-500 text-xs font-bold uppercase border border-red-200 px-2 py-1 rounded bg-red-50">Anulowane</span>}
                                            </>
                                        )}
                                    </div>

                                    <div className="text-sm text-gray-500 mb-3 pb-2 border-b border-gray-100/50">
                                        Terapeuta: <span className="font-medium text-gray-700">{getTherapistName(apt.therapistId)}</span>
                                    </div>

                                    {/* CONTENT AREA */}
                                    {isTomatisGroup ? (
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center mb-1">
                                                <div className="text-xs font-bold text-purple-700 uppercase tracking-wide flex items-center gap-2">
                                                    <Users size={14} /> Uczestnicy ({groupItem.group.length}/4)
                                                </div>
                                                
                                                {isEditable && groupItem.group.length < 4 && (
                                                    <button 
                                                        onClick={() => openAddModal({
                                                            time: apt.time,
                                                            duration: '50',
                                                            type: 'THERAPY',
                                                            therapistId: 'therapist_tomatis'
                                                        })}
                                                        className="text-xs flex items-center gap-1 bg-white border border-purple-200 text-purple-700 px-2 py-1 rounded-lg hover:bg-purple-50 transition-colors font-medium shadow-sm"
                                                    >
                                                        <UserPlus size={14} />
                                                        Dodaj uczestnika
                                                    </button>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap gap-2">
                                                {groupItem.group.map(groupApt => (
                                                    <div key={groupApt.id} className="flex-1 min-w-[220px] max-w-xs flex items-center justify-between bg-white p-2 rounded-lg border border-purple-100 shadow-sm">
                                                        <div className="flex items-center gap-2 overflow-hidden">
                                                            <div className="w-8 h-8 min-w-[2rem] rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                                                                {getPatientName(groupApt.patientId).charAt(0)}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="text-sm font-bold text-gray-800 truncate">{getPatientName(groupApt.patientId)}</p>
                                                                <p className="text-xs text-gray-500 truncate">
                                                                    {groupApt.status === 'COMPLETED' ? 'Obecny(a)' : groupApt.status === 'CANCELLED' ? 'Odwołane' : 'Zaplanowane'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        
                                                        {isEditable && (
                                                            <div className="flex gap-1 ml-2 shrink-0">
                                                                 <button 
                                                                    onClick={() => openEditModal(groupApt)}
                                                                    className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded transition-colors"
                                                                    title="Edytuj / Notatki"
                                                                >
                                                                    <Pencil size={14} />
                                                                </button>
                                                                {groupApt.status === 'SCHEDULED' && (
                                                                    <>
                                                                        <button 
                                                                            onClick={() => onStatusChange(groupApt.id, 'COMPLETED')}
                                                                            className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
                                                                            title="Oznacz obecność"
                                                                        >
                                                                            <CheckCircle size={14} />
                                                                        </button>
                                                                        <button 
                                                                            onClick={() => onStatusChange(groupApt.id, 'CANCELLED')}
                                                                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                                                                            title="Odwołaj"
                                                                        >
                                                                            <X size={14} />
                                                                        </button>
                                                                    </>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div>
                                            <div className="flex items-center gap-2 text-gray-700 font-medium mb-3">
                                                <UserIcon size={16} className="text-brand-500" />
                                                {getPatientName(apt.patientId)}
                                            </div>

                                            <div className="space-y-2 mt-2">
                                                <div className="text-xs text-gray-500 bg-gray-100 inline-block px-2 py-1 rounded">
                                                    {apt.type === 'THERAPY' ? 'Terapia Indywidualna' : apt.type === 'CONSULTATION' ? 'Konsultacja' : 'Diagnoza'}
                                                </div>

                                                {isStaff && apt.notes?.internal && (
                                                    <div className="bg-red-50 border border-red-100 p-2 rounded text-sm text-gray-700 mt-1">
                                                        <div className="flex items-center gap-2 text-red-700 font-semibold text-xs uppercase mb-1">
                                                            <Lock size={12} /> Poufne
                                                        </div>
                                                        <p className="line-clamp-2">{apt.notes.internal}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                
                                {!isTomatisGroup && isEditable && (
                                    <div className="flex flex-row md:flex-col gap-2 border-t md:border-t-0 md:border-l border-gray-100 pt-3 md:pt-0 md:pl-4 mt-2 md:mt-0">
                                        <button 
                                            onClick={() => openEditModal(apt)}
                                            className="p-2 text-brand-600 hover:bg-brand-50 rounded-lg transition-colors bg-white border border-gray-200 shadow-sm"
                                            title="Edytuj wizytę / Dodaj notatki"
                                        >
                                            <Pencil size={20} />
                                        </button>
                                        
                                        {apt.status === 'SCHEDULED' && (
                                            <>
                                                <button 
                                                    onClick={() => onStatusChange(apt.id, 'COMPLETED')}
                                                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors" 
                                                    title="Oznacz jako odbyte"
                                                >
                                                    <CheckCircle size={20} />
                                                </button>
                                                <button 
                                                    onClick={() => onStatusChange(apt.id, 'CANCELLED')}
                                                    className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors" 
                                                    title="Anuluj"
                                                >
                                                    <AlertCircle size={20} />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                     );
                 })}
             </div>
         )}
      </div>

      {/* Add/Edit Appointment Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-gray-800">
                        {editingAppointmentId ? 'Edytuj Wizytę' : 'Nowa Wizyta'} ({selectedDate})
                    </h3>
                    <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto min-h-[400px]">
                    
                    {isAdmin && (
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Terapeuta</label>
                            <select 
                                required 
                                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-yellow-50"
                                value={formData.therapistId}
                                onChange={e => setFormData({...formData, therapistId: e.target.value})}
                            >
                                <option value="">-- Wybierz terapeutę --</option>
                                {availableTherapists.map(t => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Patient Searchable Combobox */}
                    <div className="relative" ref={patientListRef}>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Pacjent *</label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input 
                                type="text"
                                className="w-full pl-10 pr-10 py-2 border rounded-lg focus:ring-2 focus:ring-brand-500 outline-none border-gray-200"
                                placeholder="Wpisz nazwisko lub imię..."
                                value={patientSearchTerm}
                                onChange={(e) => {
                                    setPatientSearchTerm(e.target.value);
                                    setFormData({ ...formData, patientId: '' }); // Clear ID on manual type until selected
                                    setShowPatientList(true);
                                }}
                                onFocus={() => setShowPatientList(true)}
                            />
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400" onClick={() => setShowPatientList(!showPatientList)}>
                                <ChevronDown size={16} />
                            </div>
                        </div>

                        {/* Dropdown List */}
                        {showPatientList && (
                            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                                {filteredPatients.length > 0 ? (
                                    filteredPatients.map(p => (
                                        <div 
                                            key={p.id}
                                            className="px-4 py-2 hover:bg-brand-50 cursor-pointer flex justify-between items-center group"
                                            onClick={() => {
                                                setFormData({ ...formData, patientId: p.id });
                                                setPatientSearchTerm(`${p.lastName} ${p.firstName}`);
                                                setShowPatientList(false);
                                            }}
                                        >
                                            <span className="font-medium text-gray-800 group-hover:text-brand-700">{p.lastName} {p.firstName}</span>
                                            <span className="text-xs text-gray-400">{p.age} lat</span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="px-4 py-3 text-gray-400 text-sm text-center">
                                        Nie znaleziono pacjenta
                                    </div>
                                )}
                            </div>
                        )}
                        {!formData.patientId && patientSearchTerm && filteredPatients.length === 0 && (
                            <p className="text-red-500 text-xs mt-1">Wybierz pacjenta z listy</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Godzina</label>
                            <input required type="time" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Czas (min)</label>
                            <select 
                                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" 
                                value={formData.duration} 
                                onChange={e => setFormData({...formData, duration: e.target.value})}
                            >
                                {durationOptions.map(min => (
                                    <option key={min} value={min}>{min} min</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Typ</label>
                         <select className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                            <option value="THERAPY">Terapia (Standard / Terapia Tomatisa)</option>
                            <option value="CONSULTATION">Konsultacja</option>
                            <option value="DIAGNOSIS">Diagnoza (Indywidualna)</option>
                        </select>
                        <p className="text-xs text-gray-500 mt-1">
                            * Metoda Tomatisa: Terapia pozwala na max 4 osoby. Diagnoza max 1 osoba.
                        </p>
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                         <h4 className="font-bold text-gray-700 mb-3 text-sm uppercase tracking-wide">Notatki z wizyty</h4>
                         
                         <div className="mb-4">
                             <label className="flex items-center gap-2 text-sm font-medium text-red-600 mb-1">
                                <Lock size={14} /> 
                                Poufne (Tylko terapeuci)
                             </label>
                             <textarea 
                                className="w-full p-2 border border-red-100 bg-red-50 rounded-lg focus:ring-2 focus:ring-red-200 outline-none resize-none h-20 text-sm" 
                                placeholder="Notatki widoczne tylko dla kadry..."
                                value={formData.internalNotes} 
                                onChange={e => setFormData({...formData, internalNotes: e.target.value})} 
                             />
                         </div>

                         <div className="mb-4">
                             <label className="flex items-center gap-2 text-sm font-medium text-blue-600 mb-1">
                                <FileText size={14} /> 
                                Przebieg wizyty (Widoczne dla rodzica)
                             </label>
                             <textarea 
                                className="w-full p-2 border border-blue-100 bg-blue-50 rounded-lg focus:ring-2 focus:ring-blue-200 outline-none resize-none h-20 text-sm" 
                                placeholder="Opis przebiegu zajęć..."
                                value={formData.summaryNotes} 
                                onChange={e => setFormData({...formData, summaryNotes: e.target.value})} 
                             />
                         </div>

                         <div>
                             <label className="flex items-center gap-2 text-sm font-medium text-green-600 mb-1">
                                <Home size={14} /> 
                                Zadania domowe (Widoczne dla rodzica)
                             </label>
                             <textarea 
                                className="w-full p-2 border border-green-100 bg-green-50 rounded-lg focus:ring-2 focus:ring-green-200 outline-none resize-none h-20 text-sm" 
                                placeholder="Lista ćwiczeń do wykonania w domu..."
                                value={formData.homeworkNotes} 
                                onChange={e => setFormData({...formData, homeworkNotes: e.target.value})} 
                             />
                         </div>
                    </div>

                    <button type="submit" className="w-full py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 font-medium mt-2">
                        {editingAppointmentId ? 'Zapisz zmiany' : 'Utwórz wizytę'}
                    </button>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};
