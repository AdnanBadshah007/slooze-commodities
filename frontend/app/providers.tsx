'use client';

import { ThemeProvider } from 'next-themes';
import { ApolloProviderWrapper } from '@/lib/apollo-provider';
import { AuthProvider } from '@/lib/auth-context';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <ApolloProviderWrapper>
        <AuthProvider>{children}</AuthProvider>
      </ApolloProviderWrapper>
    </ThemeProvider>
  );
}
