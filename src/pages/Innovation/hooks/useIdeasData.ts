import { useEffect, useState } from 'react';
import { ideasData, categoriesData } from '../data/ideasData';
//import { api, Idea, Category } from '../../../api/types';
import { api } from '../../../api/client';
import type { Idea, Category } from '../../../api/types';

export const useIdeasData = () => {
  const [ideas, setIdeas] = useState<any[]>(ideasData as any[]);
  const [categories, setCategories] = useState<any[]>(categoriesData as any[]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const [ideasRes, catsRes] = await Promise.all([api.getIdeas(), api.getCategories()]);
        if (!mounted) return;

        // Map API Idea -> UI expects numeric id; keep legacyId as id for routing compatibility
        const mapped = ideasRes.map((i) => ({
          ...i,
          id: i.legacyId ?? i.id,
        }));
        setIdeas(mapped);
        // Map categories: UI expects {name,count}
        setCategories(catsRes);
      } catch (e) {
        // Fallback to static
        console.warn('Using static ideas data (backend not reachable):', e);
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return { ideas, categories, loading, refresh: async () => {
    try {
      const ideasRes = await api.getIdeas();
      setIdeas(ideasRes.map((i) => ({ ...i, id: i.legacyId ?? i.id })));
      const catsRes = await api.getCategories();
      setCategories(catsRes);
    } catch (e) {
      console.warn('Refresh failed:', e);
    }
  }};
};
