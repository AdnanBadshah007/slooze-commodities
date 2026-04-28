'use client';

import {
  ApolloClient,
  InMemoryCache,
  createHttpLink,
  from,
} from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { setContext } from '@apollo/client/link/context';
import { useMemo } from 'react';

const TOKEN_KEY = 'slooze_token';

/**
 * Browser calls same-origin `/api/graphql`; Next.js rewrites to the Nest API (see `next.config.ts`).
 * Avoids CORS issues (e.g. localhost vs 127.0.0.1) and works when the UI and API differ only by port.
 */
function buildUri() {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/api/graphql`;
  }
  const site =
    process.env.NEXT_PUBLIC_APP_ORIGIN ?? 'http://localhost:3000';
  return `${site.replace(/\/$/, '')}/api/graphql`;
}

function makeClient() {
  const httpLink = createHttpLink({
    uri: buildUri(),
  });

  const authLink = setContext((_, { headers }) => {
    if (typeof window === 'undefined') {
      return { headers };
    }
    const token = localStorage.getItem(TOKEN_KEY);
    return {
      headers: {
        ...headers,
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
    };
  });

  return new ApolloClient({
    link: from([authLink, httpLink]),
    cache: new InMemoryCache(),
    defaultOptions: {
      watchQuery: { fetchPolicy: 'network-only' },
      query: { fetchPolicy: 'network-only' },
    },
  });
}

export function ApolloProviderWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const client = useMemo(() => makeClient(), []);
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
