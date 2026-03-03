
import React, { useState } from 'react';
import { Patient, User, UserRole, Appointment } from '../types';
import { MOCK_USERS } from '../services/storageService';
import { Search, Plus, User as UserIcon, Phone, FileText, Trash2, X, Filter, Stethoscope, Pencil, AlertCircle, Calendar, Clock, Lock, Home } from 'lucide-react';

interface PatientsViewProps {
  patients: Patient[];
  appointments: Appointment[];
  currentUser: User;
  onAddPatient: (patient: Omit<Patient, 'id' | 'createdAt'>) => void;
  onUpdatePatient: (patient: Patient) => void;
  onDeletePatient: (id: string) => void;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  age?: string;
  contact?: string;
  diagnosis?: string;
}

export const PatientsView: React.FC<PatientsViewProps> = ({ patients, appointments, currentUser, onAddPatient, onUpdatePatient, onDeletePatient }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [therapistFilterId, setTherapistFilterId] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  
  // State for Editing
  const [editingPatientId, setEditingPatientId] = useState<string | null>(null);
  
  // State for Validation Errors
  const [errors, setErrors] = useState<FormErrors>({});

  const canManagePatients = currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.THERAPIST;
  const isAdmin = currentUser.role === UserRole.ADMIN;
  // This view is generally staff only, but ensuring staff check logic
  const isStaff = currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.THERAPIST;

  // Get list of all therapists for the filter dropdown
  const allTherapists = MOCK_USERS.filter(u => u.role === UserRole.THERAPIST || u.role === UserRole.ADMIN);

  const filteredPatients = patients.filter(p => {
    // Text Search
    const matchesText = p.lastName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        p.firstName.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Therapist Filter (Admin only or implied context)
    let matchesTherapist = true;
    if (isAdmin && therapistFilterId) {
        // Check if patient has ANY appointment with this therapist
        matchesTherapist = appointments.some(a => a.patientId === p.id && a.therapistId === therapistFilterId);
    }

    return matchesText && matchesTherapist;
  });

  const [formData, setFormData] = useState({
    firstName: '', lastName: '', age: '', parentName: '', contact: '', diagnosis: '', notes: ''
  });

  const openAddModal = () => {
      setEditingPatientId(null);
      setErrors({});
      setFormData({
        firstName: '', lastName: '', age: '', parentName: '', contact: '', diagnosis: '', notes: ''
      });
      setShowModal(true);
  };

  const openEditModal = (patient: Patient, e: React.MouseEvent) => {
      e.stopPropagation(); // Prevent opening details modal
      setEditingPatientId(patient.id);
      setErrors({});
      setFormData({
        firstName: patient.firstName,
        lastName: patient.lastName,
        age: patient.age.toString(),
        parentName: patient.parentName || '',
        contact: patient.contact,
        diagnosis: patient.diagnosis,
        notes: patient.notes
      });
      setShowModal(true);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Imię jest wymagane.';
      isValid = false;
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Nazwisko jest wymagane.';
      isValid = false;
    }

    if (!formData.age) {
      newErrors.age = 'Wiek jest wymagany.';
      isValid = false;
    } else {
      const ageNum = parseInt(formData.age);
      if (isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
        newErrors.age = 'Podaj poprawny wiek (liczba).';
        isValid = false;
      }
    }

    if (!formData.contact.trim()) {
      newErrors.contact = 'Numer kontaktowy jest wymagany.';
      isValid = false;
    }

    if (!formData.diagnosis.trim()) {
      newErrors.diagnosis = 'Diagnoza jest wymagana.';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (editingPatientId) {
        // Update existing
        const originalPatient = patients.find(p => p.id === editingPatientId);
        if (originalPatient) {
            onUpdatePatient({
                ...originalPatient,
                firstName: formData.firstName,
                lastName: formData.lastName,
                age: parseInt(formData.age),
                parentName: formData.parentName,
                contact: formData.contact,
                diagnosis: formData.diagnosis,
                notes: formData.notes
            });
        }
    } else {
        // Create new
        onAddPatient({
            firstName: formData.firstName,
            lastName: formData.lastName,
            age: parseInt(formData.age),
            parentName: formData.parentName,
            contact: formData.contact,
            diagnosis: formData.diagnosis,
            notes: formData.notes
        });
    }
    
    setShowModal(false);
    setFormData({ firstName: '', lastName: '', age: '', parentName: '', contact: '', diagnosis: '', notes: '' });
    setErrors({});
    setEditingPatientId(null);
  };

  // Determine therapists working with the selected patient
  const getTherapistsForPatient = (patientId: string) => {
      const patientAppts = appointments.filter(a => a.patientId === patientId);
      const therapistIds = Array.from(new Set(patientAppts.map(a => a.therapistId)));
      return allTherapists.filter(t => therapistIds.includes(t.id));
  };

  // Helper for Details Modal - Get History
  const getPatientHistory = (patientId: string) => {
      return appointments
          .filter(a => a.patientId === patientId)
          .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)); // Sort descending (newest first)
  };

  const getTherapistName = (id: string) => {
      const t = allTherapists.find(u => u.id === id);
      return t ? t.name : 'Nieznany terapeuta';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h2 className="text-2xl font-bold text-gray-800">Kartoteka Pacjentów</h2>
            <p className="text-gray-500 text-sm">Zarządzaj danymi i historią pacjentów</p>
        </div>
        {canManagePatients && (
            <button 
            onClick={openAddModal}
            className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-all"
            >
            <Plus size={18} />
            Dodaj Pacjenta
            </button>
        )}
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Szukaj pacjenta (imię, nazwisko)..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        {isAdmin && (
            <div className="relative md:w-64">
                 <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                 <select 
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white appearance-none cursor-pointer"
                    value={therapistFilterId}
                    onChange={(e) => setTherapistFilterId(e.target.value)}
                 >
                     <option value="">Wszyscy terapeuci</option>
                     {allTherapists.map(t => (
                         <option key={t.id} value={t.id}>{t.name}</option>
                     ))}
                 </select>
            </div>
        )}
      </div>
      
      <div className="text-sm text-gray-500">
        Wyświetlono: {filteredPatients.length} pacjentów
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPatients.map(patient => (
          <div key={patient.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all group relative">
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold">
                        {patient.firstName[0]}{patient.lastName[0]}
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800">{patient.firstName} {patient.lastName}</h3>
                        <span className="text-xs text-gray-500">{patient.age} lat</span>
                    </div>
                </div>
                {canManagePatients && (
                    <div className="flex gap-1">
                        <button 
                            onClick={(e) => openEditModal(patient, e)}
                            className="text-gray-300 hover:text-brand-500 transition-colors p-1"
                            title="Edytuj pacjenta"
                        >
                            <Pencil size={16} />
                        </button>
                        <button 
                            onClick={(e) => { e.stopPropagation(); onDeletePatient(patient.id); }}
                            className="text-gray-300 hover:text-red-500 transition-colors p-1"
                            title="Usuń pacjenta"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                )}
            </div>
            
            <div className="space-y-2 text-sm text-gray-600 mt-4">
                <div className="flex items-center gap-2">
                    <UserIcon size={14} className="text-gray-400" />
                    <span>Rodzic: {patient.parentName || '-'}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Phone size={14} className="text-gray-400" />
                    <span>{patient.contact}</span>
                </div>
                <div className="flex items-start gap-2 mt-2 pt-2 border-t border-gray-50">
                    <FileText size={14} className="text-gray-400 mt-0.5" />
                    <span className="italic text-gray-500 line-clamp-2">{patient.diagnosis}</span>
                </div>
            </div>

            <button 
                onClick={() => setSelectedPatient(patient)}
                className="mt-4 w-full py-2 text-sm font-medium text-brand-600 bg-brand-50 hover:bg-brand-100 rounded-lg transition-colors"
            >
                Szczegóły
            </button>
          </div>
        ))}
      </div>

      {/* Add/Edit Patient Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-lg text-gray-800">{editingPatientId ? 'Edytuj Pacjenta' : 'Nowy Pacjent'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Imię *</label>
                  <input 
                    type="text" 
                    className={`w-full p-2 border rounded-lg focus:ring-2 outline-none ${errors.firstName ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-brand-500'}`}
                    value={formData.firstName} 
                    onChange={e => setFormData({...formData, firstName: e.target.value})} 
                  />
                  {errors.firstName && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle size={10}/> {errors.firstName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nazwisko *</label>
                  <input 
                    type="text" 
                    className={`w-full p-2 border rounded-lg focus:ring-2 outline-none ${errors.lastName ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-brand-500'}`}
                    value={formData.lastName} 
                    onChange={e => setFormData({...formData, lastName: e.target.value})} 
                  />
                  {errors.lastName && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle size={10}/> {errors.lastName}</p>}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                 <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Wiek *</label>
                    <input 
                        type="number" 
                        className={`w-full p-2 border rounded-lg focus:ring-2 outline-none ${errors.age ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-brand-500'}`}
                        value={formData.age} 
                        onChange={e => setFormData({...formData, age: e.target.value})} 
                    />
                    {errors.age && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle size={10}/> {errors.age}</p>}
                 </div>
                 <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kontakt (Telefon) *</label>
                    <input 
                        type="text" 
                        className={`w-full p-2 border rounded-lg focus:ring-2 outline-none ${errors.contact ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-brand-500'}`}
                        value={formData.contact} 
                        onChange={e => setFormData({...formData, contact: e.target.value})} 
                    />
                    {errors.contact && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle size={10}/> {errors.contact}</p>}
                 </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Imię Rodzica</label>
                <input type="text" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-brand-500 outline-none border-gray-200" value={formData.parentName} onChange={e => setFormData({...formData, parentName: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Diagnoza *</label>
                <input 
                    type="text" 
                    className={`w-full p-2 border rounded-lg focus:ring-2 outline-none ${errors.diagnosis ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-brand-500'}`}
                    value={formData.diagnosis} 
                    onChange={e => setFormData({...formData, diagnosis: e.target.value})} 
                />
                {errors.diagnosis && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle size={10}/> {errors.diagnosis}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notatki (Profilowe)</label>
                <textarea className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none h-24 resize-none" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Anuluj</button>
                <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors shadow-sm">
                    {editingPatientId ? 'Zapisz zmiany' : 'Zapisz pacjenta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selectedPatient && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                  <div className="p-6 bg-brand-50 border-b border-brand-100 flex justify-between items-start">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-800">{selectedPatient.firstName} {selectedPatient.lastName}</h2>
                        <p className="text-brand-700 font-medium">{selectedPatient.diagnosis}</p>
                      </div>
                      <button onClick={() => setSelectedPatient(null)} className="p-1 bg-white rounded-full hover:bg-gray-100 shadow-sm"><X size={20} /></button>
                  </div>
                  <div className="p-6 space-y-6">
                      <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-1">
                              <p className="text-sm text-gray-500">Wiek</p>
                              <p className="font-medium">{selectedPatient.age} lat</p>
                          </div>
                          <div className="space-y-1">
                              <p className="text-sm text-gray-500">Kontakt</p>
                              <p className="font-medium">{selectedPatient.contact}</p>
                          </div>
                          <div className="space-y-1">
                              <p className="text-sm text-gray-500">Rodzic</p>
                              <p className="font-medium">{selectedPatient.parentName || "Brak danych"}</p>
                          </div>
                          <div className="space-y-1">
                              <p className="text-sm text-gray-500">Data rejestracji</p>
                              <p className="font-medium">{new Date(selectedPatient.createdAt).toLocaleDateString('pl-PL')}</p>
                          </div>
                      </div>
                      
                      {/* Associated Therapists */}
                      <div className="border-t border-gray-100 pt-4">
                          <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                              <Stethoscope size={18} /> 
                              Zespół Terapeutyczny
                          </h4>
                          <div className="flex flex-wrap gap-2">
                              {getTherapistsForPatient(selectedPatient.id).length > 0 ? (
                                  getTherapistsForPatient(selectedPatient.id).map(t => (
                                      <div key={t.id} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium border border-blue-100">
                                          {t.name}
                                      </div>
                                  ))
                              ) : (
                                  <p className="text-gray-400 italic text-sm">Brak przypisanych wizyt do terapeutów.</p>
                              )}
                          </div>
                      </div>

                      {/* Visit History */}
                      <div className="border-t border-gray-100 pt-4">
                          <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                              <Calendar size={18} /> 
                              Historia Wizyt
                          </h4>
                          <div className="space-y-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                              {getPatientHistory(selectedPatient.id).length > 0 ? (
                                  getPatientHistory(selectedPatient.id).map(apt => (
                                      <div 
                                        key={apt.id} 
                                        className={`p-4 rounded-lg border text-sm transition-colors ${
                                            apt.status === 'COMPLETED' ? 'bg-green-50 border-green-100' : 
                                            apt.status === 'CANCELLED' ? 'bg-red-50 border-red-100 opacity-75' : 
                                            'bg-white border-gray-200'
                                        }`}
                                      >
                                          <div className="flex justify-between items-start mb-2">
                                              <div className="flex items-center gap-2 font-semibold text-gray-800">
                                                  <Calendar size={14} className="text-gray-400" />
                                                  {apt.date}
                                                  <span className="text-gray-300">|</span>
                                                  <Clock size={14} className="text-gray-400" />
                                                  {apt.time}
                                              </div>
                                              <span className={`text-xs px-2 py-0.5 rounded font-medium border ${
                                                  apt.status === 'COMPLETED' ? 'text-green-700 bg-green-100 border-green-200' :
                                                  apt.status === 'CANCELLED' ? 'text-red-700 bg-red-100 border-red-200' :
                                                  'text-blue-700 bg-blue-100 border-blue-200'
                                              }`}>
                                                  {apt.status === 'COMPLETED' ? 'Odbyta' : apt.status === 'CANCELLED' ? 'Anulowana' : 'Zaplanowana'}
                                              </span>
                                          </div>
                                          
                                          <div className="ml-0 space-y-1 text-gray-600 mb-3">
                                              <p>
                                                  <span className="text-gray-400 mr-1">Terapeuta:</span> 
                                                  {getTherapistName(apt.therapistId)}
                                              </p>
                                          </div>

                                          {/* Render Structured Notes */}
                                          <div className="space-y-2">
                                              {/* Internal - Staff Only */}
                                              {isStaff && apt.notes?.internal && (
                                                  <div className="bg-red-50/50 border border-red-100 p-2 rounded text-xs">
                                                      <span className="flex items-center gap-1 font-bold text-red-600 mb-1">
                                                          <Lock size={10} /> Notatka poufna:
                                                      </span>
                                                      {apt.notes.internal}
                                                  </div>
                                              )}
                                              {/* Public Summary */}
                                              {apt.notes?.summary && (
                                                  <div className="bg-white/80 border border-blue-100 p-2 rounded text-xs">
                                                      <span className="flex items-center gap-1 font-bold text-blue-600 mb-1">
                                                          <FileText size={10} /> Przebieg wizyty:
                                                      </span>
                                                      {apt.notes.summary}
                                                  </div>
                                              )}
                                              {/* Public Homework */}
                                              {apt.notes?.homework && (
                                                  <div className="bg-white/80 border border-green-100 p-2 rounded text-xs">
                                                      <span className="flex items-center gap-1 font-bold text-green-600 mb-1">
                                                          <Home size={10} /> Zadania domowe:
                                                      </span>
                                                      {apt.notes.homework}
                                                  </div>
                                              )}
                                          </div>
                                      </div>
                                  ))
                              ) : (
                                  <p className="text-gray-400 italic text-sm text-center py-4">Brak historii wizyt dla tego pacjenta.</p>
                              )}
                          </div>
                      </div>

                      {/* General Notes */}
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                          <h4 className="font-bold text-gray-700 mb-2 flex items-center gap-2"><FileText size={18}/> Notatki Profilowe</h4>
                          <p className="text-gray-600 whitespace-pre-wrap">{selectedPatient.notes}</p>
                      </div>
                  </div>
                  <div className="p-6 border-t border-gray-100 bg-gray-50 text-right">
                      <button onClick={() => setSelectedPatient(null)} className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700">Zamknij</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
