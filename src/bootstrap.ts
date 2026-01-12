import { api } from './api/client';
import { ideasData, categoriesData } from './pages/Innovation/data/ideasData';

// Run once per browser (localStorage flag). Backend is also idempotent.
export async function bootstrapBackend() {
  try {
    const done = localStorage.getItem('ihub_bootstrapped');
    if (done) return;

    await api.bootstrap({
      ideas: ideasData,
      categories: categoriesData,
      notifications: [],
      me: { name: 'Guest', role: 'User' },
      home: null,
    });

    localStorage.setItem('ihub_bootstrapped', '1');
  } catch (e) {
    // Backend might be down; ignore so UI can still load static.
    console.warn('Bootstrap skipped:', e);
  }
}
