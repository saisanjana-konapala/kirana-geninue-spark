import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface CreditEntry {
  id: string;
  user_id: string;
  customer_id: string;
  amount: number;
  description: string;
  type: string;
  status: string;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export function useCreditEntries() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['credit_entries', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('credit_entries' as any)
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as CreditEntry[];
    },
    enabled: !!user,
  });
}

export function useAddCreditEntry() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entry: { customer_id: string; amount: number; description: string; type: string; due_date?: string }) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase.from('credit_entries' as any).insert({
        ...entry,
        user_id: user.id,
        due_date: entry.due_date || null,
      } as any);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['credit_entries'] }),
    onError: () => toast.error('Failed to save credit entry'),
  });
}

export function useUpdateCreditStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from('credit_entries' as any).update({ status } as any).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['credit_entries'] }),
    onError: () => toast.error('Failed to update status'),
  });
}
