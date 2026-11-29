import type { Metadata } from 'next';
import { AuthForm } from '@/components/AuthForm';

export const metadata: Metadata = {
  title: 'Log in · SwarmOS',
  description: 'Log in to your SwarmOS account and open your LangGraph runs.',
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
