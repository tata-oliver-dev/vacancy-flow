import { JobApplication, ApplicationStatus } from '../types';

const STORAGE_KEY = 'vacancyflow_apps_v1';

export const getApplications = (): JobApplication[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to load applications", error);
    return [];
  }
};

export const saveApplication = (app: JobApplication): void => {
  const apps = getApplications();
  const existingIndex = apps.findIndex((a) => a.id === app.id);
  
  if (existingIndex >= 0) {
    apps[existingIndex] = app;
  } else {
    apps.push(app);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
};

export const deleteApplication = (id: string): void => {
  const apps = getApplications();
  const newApps = apps.filter((a) => a.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newApps));
};

export const updateApplicationStatus = (id: string, newStatus: ApplicationStatus): void => {
    const apps = getApplications();
    const app = apps.find(a => a.id === id);
    if(app) {
        // Initialize history if it doesn't exist (for old data)
        if (!app.statusHistory) {
            app.statusHistory = [{
                status: app.status,
                timestamp: app.createdAt
            }];
        }

        // Only add to history if status actually changed
        if (app.status !== newStatus) {
            app.statusHistory.push({
                status: newStatus,
                timestamp: Date.now()
            });
            app.status = newStatus;
            saveApplication(app);
        }
    }
}