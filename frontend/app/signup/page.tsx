import type { Metadata } from 'next';
import { AuthForm } from '@/components/AuthForm';

export const metadata: Metadata = {
  title: 'Create account · SwarmOS',
  description: 'Create a SwarmOS account, connect LangSmith, and analyze LangGraph handoffs.',
};

export default function SignupPage() {
  return <AuthForm mode="signup" />;
}
