import { User } from '../types';

const USERS_KEY = 'vacancyflow_users_v1';
const SESSION_KEY = 'vacancyflow_session_v1';

// Helper for ID generation with fallback
const generateId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Simple UUID v4 polyfill
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export const register = (name: string, email: string, password: string): User => {
  const usersStr = localStorage.getItem(USERS_KEY);
  const users = usersStr ? JSON.parse(usersStr) : [];

  if (users.find((u: any) => u.email === email)) {
    throw new Error('E-mail já cadastrado.');
  }

  const newUser = {
    id: generateId(),
    name,
    email,
    password, // Note: In a real app, never store plain text passwords!
  };

  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  
  // Auto login after register
  const { password: _, ...userWithoutPass } = newUser;
  localStorage.setItem(SESSION_KEY, JSON.stringify(userWithoutPass));
  
  return userWithoutPass;
};

export const login = (email: string, password: string): User => {
  const usersStr = localStorage.getItem(USERS_KEY);
  const users = usersStr ? JSON.parse(usersStr) : [];

  const user = users.find((u: any) => u.email === email && u.password === password);

  if (!user) {
    throw new Error('E-mail ou senha inválidos.');
  }

  const { password: _, ...userWithoutPass } = user;
  localStorage.setItem(SESSION_KEY, JSON.stringify(userWithoutPass));
  
  return userWithoutPass;
};

export const logout = (): void => {
  localStorage.removeItem(SESSION_KEY);
};

export const getCurrentUser = (): User | null => {
  const sessionStr = localStorage.getItem(SESSION_KEY);
  return sessionStr ? JSON.parse(sessionStr) : null;
};