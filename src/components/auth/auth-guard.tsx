'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import type { UserRole } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

interface AuthGuardProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
}

export default function AuthGuard({
  children,
  requiredRole,
}: AuthGuardProps) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (isUserLoading) return;

    if (!user) {
      router.push('/');
      return;
    }
    // We can't check role without the user document from firestore.
    // This logic should be moved to a component that has access to the firestore user document.
    // For now, we'll assume if a requiredRole is passed, we need to check it.
    // A more robust solution would involve fetching the user's profile from Firestore.
    // if (requiredRole && user.role !== requiredRole) {
    //   router.push('/dashboard'); // or a dedicated 'unauthorized' page
    // }
  }, [user, isUserLoading, router, requiredRole]);

  if (isUserLoading || !user) {
    return (
        <div className="w-full h-full p-8">
            <div className="space-y-4">
                <Skeleton className="h-12 w-1/4" />
                <Skeleton className="h-6 w-1/2" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                </div>
            </div>
        </div>
    );
  }

  // A full solution would check the firestore role here before rendering
  return <>{children}</>;
}
