import type { User } from '@/types';

export const MOCK_USERS: User[] = [
  {
    id: 'USR001',
    name: 'Budi Santoso',
    username: 'owner',
    password: 'owner123',
    role: 'owner',
    isActive: true,
  },
  {
    id: 'USR002',
    name: 'Siti Rahayu',
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    isActive: true,
  },
  {
    id: 'USR003',
    name: 'Andi Wijaya',
    username: 'kasir',
    password: 'kasir123',
    role: 'cashier',
    isActive: true,
  },
];
