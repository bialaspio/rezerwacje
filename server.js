import express from 'express';
import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dbConfig from './config/database.js';

const app = express();
const PORT = 3001;

app.use(express.json());

// Połączenie z bazą danych
let db;
try {
  db = await mysql.createConnection(dbConfig);
  console.log('Connected to MySQL database');
} catch (error) {
  console.error('Database connection failed:', error);
  process.exit(1);
}

// Mock users database (would be in real DB)
/*const mockUsers = {
  'admin@logo.pl': { id: 'admin1', name: 'Dr. Anna (Admin)', role: 'ADMIN', email: 'admin@logo.pl' },
  'tomasz@logo.pl': { id: 'therapist1', name: 'Mgr Tomasz (Terapeuta)', role: 'THERAPIST', email: 'tomasz@logo.pl' },
  'rodzic@logo.pl': { id: 'parent1', name: 'Piotr Kowalski', role: 'PARENT', email: 'rodzic@logo.pl', childrenIds: ['1'] }
};*/

// Endpoint logowania
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  try {
    // Query do bazy danych
    const query = 'SELECT id, email, password_hash, full_name, role FROM users WHERE email = ?';
    console.log('Executing query:', query, 'with params:', [username]);
    const [rows] = await db.query(query, [username]);
    console.log('Query result - rows found:', rows.length, 'rows:', rows);

    if (rows.length === 0) {
      return res.status(401).json({ 
        error: 'Invalid credentials',
        debug: {
          query: query,
          params: [username],
          rowsFound: 0,
          rows: rows
        }
      });
    }

    const user = rows[0];
    
    // Sprawdzenie hasła
    console.log('Password verification:');
    console.log('  Entered password:', password);
    console.log('  Password hash from DB:', user.password_hash);
    console.log('  Hash length:', user.password_hash?.length);

    console.log("Długość wpisanego hasła:", req.body.password.length);
    console.log("Czy są spacje?:", req.body.password !== req.body.password.trim());
    console.log("Typ danych hasła:", typeof req.body.password);
    
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    console.log('  bcrypt.compare result:', isValidPassword);

    if (!isValidPassword) {
      return res.status(401).json({ 
        error: 'Invalid credentials - wrong password',
        debug: {
          userFound: user.email,
          passwordHashExists: !!user.password_hash,
          hashLength: user.password_hash?.length,
          enteredPassword: password,
          passwordHash: user.password_hash,
          bcryptCompareResult: isValidPassword
        }
      });
    }

    // Generowanie JWT tokenu
    const token = jwt.sign({ id: user.id, email: user.email }, 'your_secret_key', { expiresIn: '24h' });
    
    // Zwracanie danych użytkownika (bez hasła)
    res.json({ 
      token, 
      user: { 
        id: user.id, 
        email: user.email, 
        name: user.full_name, 
        role: user.role 
      } 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Endpoint dla pacjentów
app.get('/api/patients', (req, res) => {
  try {
    // For now, return mock data from localStorage would be here
    res.json([
      {
        id: '1',
        firstName: 'Jan',
        lastName: 'Kowalski',
        age: 6,
        parentName: 'Piotr Kowalski',
        parentId: 'parent1',
        contact: '500-100-100',
        diagnosis: 'Rotacyzm',
        notes: 'Pacjent testowy',
        createdAt: Date.now()
      }
    ]);
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Endpoint dla wizyt
app.get('/api/appointments', (req, res) => {
  try {
    res.json([]);
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Endpoint do dodania pacjenta
app.post('/api/patients', (req, res) => {
  try {
    const newPatient = { ...req.body, id: Date.now().toString(), createdAt: Date.now() };
    res.json(newPatient);
  } catch (error) {
    console.error('Add patient error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Endpoint do dodania wizyty
app.post('/api/appointments', (req, res) => {
  try {
    const newAppointment = { ...req.body, id: Date.now().toString() };
    res.json(newAppointment);
  } catch (error) {
    console.error('Add appointment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});