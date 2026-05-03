import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  created_at: string;
  user_id: string;
}

export function useCustomers() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['customers', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as Customer[];
    },
    enabled: !!user,
  });
}

export function useAddCustomer() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (customer: { name: string; phone: string }) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase.from('customers').insert({
        ...customer,
        user_id: user.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: () => {
      toast.error('Failed to save customer');
    },
  });
}

export function useAddCustomersBulk() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (customers: { name: string; phone: string }[]) => {
      if (!user) throw new Error('Not authenticated');
      const rows = customers.map((c) => ({ ...c, user_id: user.id }));
      const { error } = await supabase.from('customers').insert(rows);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: () => {
      toast.error('Failed to import customers');
    },
  });
}
