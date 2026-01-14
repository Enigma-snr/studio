'use client';

import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import type { UserProfile, UserRole } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';
import { doc } from 'firebase/firestore';

interface AuthGuardProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
}

export default function AuthGuard({
  children,
  requiredRole,
}: AuthGuardProps) {
  const { user, isUserLoading: isAuthLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [user, firestore]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const isLoading = isAuthLoading || isProfileLoading;

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.push('/');
      return;
    }
    
    if (requiredRole && userProfile?.role !== requiredRole) {
      router.push('/dashboard'); 
    }
  }, [user, userProfile, isLoading, router, requiredRole]);

  if (isLoading || !user || (requiredRole && userProfile?.role !== requiredRole)) {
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

  return <>{children}</>;
}
