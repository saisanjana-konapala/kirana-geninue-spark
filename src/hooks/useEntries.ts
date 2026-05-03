import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface Entry {
  id: string;
  type: string;
  amount: number;
  description: string;
  category: string;
  date: string;
  language: string;
  created_at: string;
  user_id: string;
}

export function useEntries() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['entries', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as Entry[];
    },
    enabled: !!user,
  });
}

export function useTodayEntries() {
  const { data: entries = [] } = useEntries();
  const today = new Date().toISOString().split('T')[0];
  return entries.filter((e) => e.date === today);
}

export function useTodaySales() {
  const todayEntries = useTodayEntries();
  return todayEntries.filter((e) => e.type === 'sale').reduce((s, e) => s + e.amount, 0);
}

export function useTodayExpenses() {
  const todayEntries = useTodayEntries();
  return todayEntries.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
}

export function useWeeklyData() {
  const { data: entries = [] } = useEntries();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const result = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const daySales = entries.filter((e) => e.type === 'sale' && e.date === dateStr).reduce((s, e) => s + e.amount, 0);
    const dayExpenses = entries.filter((e) => e.type === 'expense' && e.date === dateStr).reduce((s, e) => s + e.amount, 0);
    result.push({ day: days[d.getDay()], sales: daySales, expenses: dayExpenses, profit: daySales - dayExpenses });
  }
  return result;
}

export function useAddEntry() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (entry: { type: string; amount: number; description: string; category: string; date: string; language: string }) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase.from('entries').insert({
        ...entry,
        user_id: user.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entries'] });
    },
    onError: () => {
      toast.error('Failed to save entry');
    },
  });
}
