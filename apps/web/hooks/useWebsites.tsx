'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';


export type UptimeTick = {
  timestamp: string;
  isUp: boolean;
};

export type Website = {
  id: string;
  url: string;
  name: string;
  status: 'up' | 'down';
  uptime90: number;
  ticks: UptimeTick[];
};

// Mock data to work on the UI without calling the backend yet.
const MOCK_WEBSITES: Website[] = [
  {
    id: '1',
    name: 'Production API',
    url: 'https://api.example.com',
    status: 'up',
    uptime90: 99.98,
    ticks: Array.from({ length: 30 }).map((_, i) => ({
      timestamp: new Date(Date.now() - (30 - i) * 60000).toISOString(),
      isUp: Math.random() > 0.05,
    })),
  },
  {
    id: '2',
    name: 'Marketing Website',
    url: 'https://example.com',
    status: 'down',
    uptime90: 89.45,
    ticks: Array.from({ length: 30 }).map((_, i) => ({
      timestamp: new Date(Date.now() - (30 - i) * 60000).toISOString(),
      isUp: i >= 28 ? false : Math.random() > 0.1, // Recent failure
    })),
  },
];

export function useWebsites() {
    const {getToken} = useAuth();
    return useQuery({
        queryKey: ['websites'],
        queryFn: async (): Promise<Website[]> => {
        const token =await getToken();
    const data = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/website`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log(data)
    return data.data.website as Website[]; 
     
    },
  });
}

export function useAddWebsite() {
  const queryClient = useQueryClient();
    const {getToken} = useAuth();
  return useMutation({
    mutationFn: async (newWebsite: { name: string; url: string }) => {
      const token =await getToken();
       const res =  await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/website`, newWebsite, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }); 
return res.data.id

    },
    onSuccess: () => {
      // This ensures we refresh the UI
      queryClient.invalidateQueries({ queryKey: ['websites'] });
    },
  });
}
