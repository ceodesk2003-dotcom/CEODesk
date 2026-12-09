'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import NextLink from 'next/link';
import React, { useMemo, useEffect, useCallback } from 'react';

/**
 * Returns a stable navigate function (same identity across renders), so it can
 * sit in effect dependency lists without re-running the effect every render.
 */
export function useNavigate() {
  const router = useRouter();
  return useCallback(
    (to: string | number, options: { replace?: boolean } = {}) => {
      if (typeof to === 'number') {
        if (to === -1) {
          router.back();
        }
        return;
      }
      if (options?.replace) {
        router.replace(to);
      } else {
        router.push(to);
      }
    },
    [router]
  );
}

export function useLocation(): any {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams ? (searchParams.toString() ? `?${searchParams.toString()}` : '') : '';

  return useMemo(() => ({
    pathname: pathname || '',
    search,
    state: {},
    hash: typeof window !== 'undefined' ? window.location.hash : '',
  }), [pathname, search]);
}

export function Link({ to, href, children, ...props }: any) {
  return (
    <NextLink href={to || href} {...props}>
      {children}
    </NextLink>
  );
}

export function Navigate({ to, replace = false }: any) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate(to, { replace });
  }, [to, replace, navigate]);
  return null;
}
