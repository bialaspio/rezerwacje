
import { Patient, Appointment, User, UserRole } from '../types';

const PATIENTS_KEY = 'logo_patients_v10'; // Bumped version to v10
const APPOINTMENTS_KEY = 'logo_appointments_v10';

// --- DATA GENERATORS ARRAYS ---
const firstNamesMale = ['Jan', 'Piotr', 'Michał', 'Krzysztof', 'Adam', 'Jakub', 'Filip', 'Antoni', 'Szymon', 'Kacper', 'Wojciech', 'Franciszek', 'Mikołaj', 'Mateusz', 'Bartosz', 'Igor', 'Oliwier', 'Stanisław', 'Leon', 'Tymon', 'Ignacy', 'Marcel'];
const firstNamesFemale = ['Anna', 'Maria', 'Zofia', 'Hanna', 'Julia', 'Maja', 'Lena', 'Alicja', 'Zuzanna', 'Amelia', 'Oliwia', 'Natalia', 'Wiktoria', 'Emilia', 'Laura', 'Pola', 'Iga', 'Marcelina', 'Antonina', 'Klara', 'Liliana', 'Łucja'];
const parentFirstNamesMale = ['Marek', 'Andrzej', 'Tomasz', 'Paweł', 'Grzegorz', 'Marcin', 'Dariusz', 'Jacek', 'Robert', 'Sławomir'];
const lastNames = ['Nowak', 'Kowalski', 'Wiśniewski', 'Wójcik', 'Kowalczyk', 'Kamiński', 'Lewandowski', 'Zieliński', 'Szymański', 'Woźniak', 'Dąbrowski', 'Kozłowski', 'Jankowski', 'Mazur', 'Wojciechowski', 'Kwiatkowski', 'Krawczyk', 'Kaczmarek', 'Piotrowski', 'Grabowski'];
const diagnoses = [
  'Rotacyzm', 
  'Sygmatyzm międzyzębowy', 
  'Opóźniony rozwój mowy', 
  'Afazja dziecięca', 
  'Jąkanie wczesnodziecięce', 
  'Wady wymowy - szereg szumiący', 
  'Kappacyzm', 
  'Lambdacyzm', 
  'Zaburzenia przetwarzania słuchowego', 
  'Dyzartria'
];

// --- BASE USERS ---
const BASE_USERS: User[] = [
  {
    id: 'admin1',
    name: 'Dr. Anna (Admin)',
    role: UserRole.ADMIN,
    email: 'admin@logo.pl'
  },
  {
    id: 'therapist1',
    name: 'Mgr Tomasz (Terapeuta)',
    role: UserRole.THERAPIST,
    email: 'tomasz@logo.pl'
  },
  {
    id: 'therapist2',
    name: 'Mgr Julia (Terapeuta)',
    role: UserRole.THERAPIST,
    email: 'julia@logo.pl'
  },
  {
    id: 'therapist3',
    name: 'Mgr Piotr (Terapeuta)',
    role: UserRole.THERAPIST,
    email: 'piotr@logo.pl'
  },
  {
    id: 'therapist4',
    name: 'Mgr Karolina (Neurologopeda)',
    role: UserRole.THERAPIST,
    email: 'karolina@logo.pl'
  },
  {
    id: 'therapist_tomatis',
    name: 'Mgr Ewa (Metoda Tomatisa)',
    role: UserRole.THERAPIST,
    email: 'ewa@logo.pl'
  },
  {
    id: 'parent1',
    name: 'Piotr Kowalski',
    role: UserRole.PARENT,
    email: 'rodzic@logo.pl',
    childrenIds: ['1'] 
  }
];

// --- GENERATED PARENTS & CHILDREN ---
const EXTRA_PARENTS: User[] = [];
const EXTRA_CHILDREN: Patient[] = [];

// Generate 20 test parents (rodzic0@logo.pl to rodzic19@logo.pl)
for (let i = 0; i < 20; i++) {
  const parentId = `parent_gen_${i}`;
  const email = `rodzic${i}@logo.pl`;
  
  // Assign a consistent last name to the family based on index
  const familyLastName = lastNames[i % lastNames.length];
  const parentFirstName = parentFirstNamesMale[i % parentFirstNamesMale.length];
  
  // This ensures the parent has a real name like "Marek Nowak"
  const parentName = `${parentFirstName} ${familyLastName}`; 
  
  // Varying number of children: (i % 3) + 1 results in 1, 2, or 3 children
  const childrenCount = (i % 3) + 1;
  const childrenIds: string[] = [];

  for (let c = 0; c < childrenCount; c++) {
      const childId = `child_${i}_${c}`;
      childrenIds.push(childId);

      const isMale = Math.random() > 0.5;
      const firstName = isMale 
        ? firstNamesMale[Math.floor(Math.random() * firstNamesMale.length)] 
        : firstNamesFemale[Math.floor(Math.random() * firstNamesFemale.length)];
      
      // Logic to feminize surnames ending in 'i' (e.g. Kowalski -> Kowalska)
      let childLastName = familyLastName;
      if (!isMale) {
          if (childLastName.endsWith('ski')) childLastName = childLastName.replace('ski', 'ska');
          else if (childLastName.endsWith('cki')) childLastName = childLastName.replace('cki', 'cka');
          else if (childLastName.endsWith('dzki')) childLastName = childLastName.replace('dzki', 'dzka');
      }
      
      EXTRA_CHILDREN.push({
          id: childId,
          firstName: firstName,
          lastName: childLastName,
          age: 3 + Math.floor(Math.random() * 10),
          parentName: parentName,
          parentId: parentId,
          contact: `500-${100+i}-${200+c}`,
          diagnosis: diagnoses[Math.floor(Math.random() * diagnoses.length)],
          notes: `Pacjent pod opieką: ${parentName}.`,
          createdAt: Date.now()
      });
  }

  EXTRA_PARENTS.push({
    id: parentId,
    name: parentName,
    role: UserRole.PARENT,
    email: email,
    childrenIds: childrenIds
  });
}

export const MOCK_USERS: User[] = [...BASE_USERS, ...EXTRA_PARENTS];

// --- MAIN DATA GENERATION FUNCTIONS ---

const generatePatients = (): Patient[] => {
  const patients: Patient[] = [];
  
  // 1. Hardcoded sample patients
  patients.push(
    {
      id: '1',
      firstName: 'Jan',
      lastName: 'Kowalski',
      age: 6,
      parentName: 'Piotr Kowalski',
      parentId: 'parent1',
      contact: '500-100-100',
      diagnosis: 'Rotacyzm, opóźniony rozwój mowy',
      notes: 'Lubi dinozaury. Współpraca dobra.',
      createdAt: Date.now()
    },
    {
      id: '2',
      firstName: 'Zuzia',
      lastName: 'Nowak',
      age: 4,
      parentName: 'Piotr Nowak',
      parentId: 'parent2', 
      contact: '600-200-200',
      diagnosis: 'Sygmatyzm międzyzębowy',
      notes: 'Wymaga częstych przerw.',
      createdAt: Date.now()
    }
  );

  // 2. Add Generated Children linked to Generated Parents
  patients.push(...EXTRA_CHILDREN);

  // 3. Generate additional random patients (orphaned / unlinked for admin view fullness)
  for (let i = 0; i < 30; i++) {
    const isMale = Math.random() > 0.5;
    const firstName = isMale 
      ? firstNamesMale[Math.floor(Math.random() * firstNamesMale.length)] 
      : firstNamesFemale[Math.floor(Math.random() * firstNamesFemale.length)];
    
    let lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    
    // Feminize surname for random patients too
    if (!isMale) {
        if (lastName.endsWith('ski')) lastName = lastName.replace('ski', 'ska');
        else if (lastName.endsWith('cki')) lastName = lastName.replace('cki', 'cka');
        else if (lastName.endsWith('dzki')) lastName = lastName.replace('dzki', 'dzka');
    }
    
    patients.push({
      id: `gen_random_${i}`,
      firstName: firstName,
      lastName: lastName,
      age: Math.floor(Math.random() * 10) + 3, // 3-12 years old
      parentName: `${isMale ? 'Pan' : 'Pani'} ${lastName}`,
      contact: `500-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}`,
      diagnosis: diagnoses[Math.floor(Math.random() * diagnoses.length)],
      notes: 'Pacjent skierowany z przedszkola.',
      createdAt: Date.now() - Math.floor(Math.random() * 10000000000)
    });
  }
  return patients;
};

const generateAppointments = (patients: Patient[]): Appointment[] => {
  const appointments: Appointment[] = [];
  const standardTherapists = MOCK_USERS.filter(u => u.role === UserRole.THERAPIST && u.id !== 'therapist_tomatis');
  const tomatisTherapist = MOCK_USERS.find(u => u.id === 'therapist_tomatis');
  
  const statuses: Appointment['status'][] = ['SCHEDULED', 'COMPLETED', 'CANCELLED'];
  const types: Appointment['type'][] = ['THERAPY', 'CONSULTATION', 'DIAGNOSIS'];

  // --- 1. GENERATE SPECIFIC HISTORY FOR DEMO PARENT CHILD (Jan Kowalski - ID 1) ---
  const demoChildId = '1';
  const demoTherapistId = 'therapist1';

  // History 1: 2 days ago
  const d1 = new Date();
  d1.setDate(d1.getDate() - 2);
  appointments.push({
    id: 'demo_hist_1',
    patientId: demoChildId,
    therapistId: demoTherapistId,
    date: d1.toISOString().split('T')[0],
    time: '16:00',
    duration: 45,
    type: 'THERAPY',
    status: 'COMPLETED',
    notes: {
      internal: 'Janek był dzisiaj nieco rozproszony, ale udało się wykonać 80% planu.',
      summary: 'Dzisiaj skupiliśmy się na głosce "Sz" w nagłosie. Janek świetnie radzi sobie z pojedynczymi wyrazami (szafa, szalik). Rozpoczęliśmy łączenie w proste zdania.',
      homework: 'Proszę powtarzać z Jankiem listę wyrazów z zeszytu (strona 4). Dodatkowo ćwiczenie "Zdmuchiwanie świeczki" - 5 minut dziennie.'
    }
  });

  // History 2: 9 days ago
  const d2 = new Date();
  d2.setDate(d2.getDate() - 9);
  appointments.push({
    id: 'demo_hist_2',
    patientId: demoChildId,
    therapistId: demoTherapistId,
    date: d2.toISOString().split('T')[0],
    time: '16:00',
    duration: 45,
    type: 'THERAPY',
    status: 'COMPLETED',
    notes: {
      internal: 'Postępy w pionizacji języka. Wędzidełko w normie.',
      summary: 'Intensywna praca nad pionizacją języka. Ćwiczenia "Konik" i "Malarz" wychodzą bardzo dobrze.',
      homework: 'Ćwiczenie "Konik" (kląskanie) - 3 serie po 15 powtórzeń. Kontrolować, aby żuchwa była nieruchoma.'
    }
  });

  // History 3: 16 days ago
  const d3 = new Date();
  d3.setDate(d3.getDate() - 16);
  appointments.push({
    id: 'demo_hist_3',
    patientId: demoChildId,
    therapistId: demoTherapistId,
    date: d3.toISOString().split('T')[0],
    time: '15:30',
    duration: 60,
    type: 'DIAGNOSIS',
    status: 'COMPLETED',
    notes: {
      internal: 'Diagnoza potwierdziła rotacyzm i sygmatyzm. Plan terapii ustalony.',
      summary: 'Pierwsze spotkanie diagnostyczne. Przeprowadziliśmy badanie mowy oraz słuchu fonemowego. Ustaliliśmy plan działania na najbliższe 3 miesiące.',
      homework: 'Założenie zeszytu do ćwiczeń. Obserwacja dziecka podczas jedzenia (czy domyka buzię).'
    }
  });

  // Upcoming 1: Tomorrow
  const d4 = new Date();
  d4.setDate(d4.getDate() + 1);
  appointments.push({
    id: 'demo_fut_1',
    patientId: demoChildId,
    therapistId: demoTherapistId,
    date: d4.toISOString().split('T')[0],
    time: '16:00',
    duration: 45,
    type: 'THERAPY',
    status: 'SCHEDULED',
    notes: { internal: '', summary: '', homework: '' }
  });


  // --- 2. TOMATIS THERAPIST SPECIFIC GENERATION ---
  if (tomatisTherapist) {
    const today = new Date().toISOString().split('T')[0];
    
    // 2a. Past GROUP Session (3 kids) - Completed
    const pastGroupDate = new Date();
    pastGroupDate.setDate(pastGroupDate.getDate() - 1); // Yesterday
    const pGroupDateStr = pastGroupDate.toISOString().split('T')[0];
    
    const groupPatients = patients.slice(5, 8); // Grab 3 random patients
    groupPatients.forEach((p, idx) => {
        appointments.push({
            id: `tomatis_hist_group_${idx}`,
            patientId: p.id,
            therapistId: tomatisTherapist.id,
            date: pGroupDateStr,
            time: '15:00',
            duration: 50, // Tomatis duration
            type: 'THERAPY',
            status: 'COMPLETED',
            notes: {
                internal: 'Sesja grupowa przebiegła pomyślnie.',
                summary: 'Trening słuchowy - sesja 4/10. Dziecko chętnie zakłada słuchawki.',
                homework: 'Odpoczynek po sesji.'
            }
        });
    });

    // 2b. Future GROUP Session (4 kids - Full) - Scheduled (Today)
    const futureGroupPatients = patients.slice(8, 12); // Grab 4 different patients
    futureGroupPatients.forEach((p, idx) => {
        appointments.push({
            id: `tomatis_fut_group_${idx}`,
            patientId: p.id,
            therapistId: tomatisTherapist.id,
            date: today,
            time: '17:00',
            duration: 50, // Tomatis duration
            type: 'THERAPY',
            status: 'SCHEDULED',
            notes: { internal: '', summary: '', homework: '' }
        });
    });

    // 2c. Diagnosis (Single) - Scheduled (Tomorrow)
    const diagDate = new Date();
    diagDate.setDate(diagDate.getDate() + 1);
    const diagDateStr = diagDate.toISOString().split('T')[0];
    const diagPatient = patients[13];
    appointments.push({
        id: `tomatis_fut_diag_1`,
        patientId: diagPatient.id,
        therapistId: tomatisTherapist.id,
        date: diagDateStr,
        time: '10:00',
        duration: 60,
        type: 'DIAGNOSIS',
        status: 'SCHEDULED',
        notes: { internal: '', summary: '', homework: '' }
    });
  }

  // --- 3. RANDOM GENERATION FOR OTHERS ---
  patients.filter(p => p.id !== '1').forEach(patient => {
    // 10% chance to be Tomatis patient if not already covered, but let's keep random simple
    // mostly assigning to standard therapists
    const numApts = Math.floor(Math.random() * 2) + 1;
    for (let j = 0; j < numApts; j++) {
       const therapist = standardTherapists[Math.floor(Math.random() * standardTherapists.length)];
       if (!therapist) continue;

       const dateOffset = Math.floor(Math.random() * 14) - 7; // -7 to +7 days
       const d = new Date();
       d.setDate(d.getDate() + dateOffset);
       
       const status = dateOffset < 0 ? 'COMPLETED' : 'SCHEDULED';
       
       appointments.push({
         id: `apt_${patient.id}_${j}`,
         patientId: patient.id,
         therapistId: therapist.id,
         date: d.toISOString().split('T')[0],
         time: `${Math.floor(Math.random() * 8) + 8}:00`, // 8:00 - 16:00
         duration: 45,
         type: types[Math.floor(Math.random() * types.length)],
         status: status,
         notes: {
            internal: status === 'COMPLETED' ? 'Pacjent współpracował.' : '',
            summary: status === 'COMPLETED' ? 'Standardowe ćwiczenia artykulacyjne.' : '',
            homework: status === 'COMPLETED' ? 'Powtórzenie materiału z zajęć.' : ''
         }
       });
    }
  });

  return appointments;
};

// Initialize Data
let cachedPatients: Patient[] | null = null;
let cachedAppointments: Appointment[] | null = null;

export const authenticateUser = (email: string): User | null => {
    return MOCK_USERS.find(u => u.email === email) || null;
};

// API functions
const API_BASE = '/api';

export const getPatients = async (): Promise<Patient[]> => {
  try {
    const response = await fetch(`${API_BASE}/patients`);
    if (!response.ok) throw new Error('Failed to fetch patients');
    cachedPatients = await response.json();
    return cachedPatients;
  } catch (error) {
    console.error('Error fetching patients:', error);
    // Fallback to cached or generated data
    if (cachedPatients) return cachedPatients;
    const generated = generatePatients();
    cachedPatients = generated;
    return generated;
  }
};

export const savePatients = async (patients: Patient[]) => {
  cachedPatients = patients;
  try {
    // Could implement API call here for persistence
    // await fetch(`${API_BASE}/patients`, { method: 'PUT', ... })
  } catch (error) {
    console.error('Error saving patients:', error);
  }
};

export const addPatient = async (patient: Omit<Patient, 'id' | 'createdAt'>) => {
  try {
    const response = await fetch(`${API_BASE}/patients`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patient)
    });
    if (!response.ok) throw new Error('Failed to add patient');
    return await response.json();
  } catch (error) {
    console.error('Error adding patient:', error);
    throw error;
  }
};

export const getAppointments = async (): Promise<Appointment[]> => {
  try {
    const response = await fetch(`${API_BASE}/appointments`);
    if (!response.ok) throw new Error('Failed to fetch appointments');
    cachedAppointments = await response.json();
    return cachedAppointments;
  } catch (error) {
    console.error('Error fetching appointments:', error);
    // Fallback to cached or generated data
    if (cachedAppointments) return cachedAppointments;
    const patients = generatePatients();
    const generated = generateAppointments(patients);
    cachedAppointments = generated;
    return generated;
  }
};

export const saveAppointments = async (appointments: Appointment[]) => {
  cachedAppointments = appointments;
  try {
    // Could implement API call here for persistence
    // await fetch(`${API_BASE}/appointments`, { method: 'PUT', ... })
  } catch (error) {
    console.error('Error saving appointments:', error);
  }
};

export const addAppointment = async (appointment: Omit<Appointment, 'id'>) => {
  try {
    const response = await fetch(`${API_BASE}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointment)
    });
    if (!response.ok) throw new Error('Failed to add appointment');
    return await response.json();
  } catch (error) {
    console.error('Error adding appointment:', error);
    throw error;
  }
};
