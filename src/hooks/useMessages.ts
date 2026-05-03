import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface MarketingMessage {
  id: string;
  message: string;
  language: string;
  sent_to: number;
  delivered: number;
  replied: number;
  created_at: string;
  user_id: string;
}

export function useMessages() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['messages', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('marketing_messages')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as MarketingMessage[];
    },
    enabled: !!user,
  });
}

export function useAddMessage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (msg: { message: string; language: string; sent_to: number; delivered: number; replied: number }) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase.from('marketing_messages').insert({
        ...msg,
        user_id: user.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
    },
    onError: () => {
      toast.error('Failed to save message');
    },
  });
}
