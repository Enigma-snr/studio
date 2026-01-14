'use client';

import AuthGuard from '@/components/auth/auth-guard';
import { ProfileForm } from '@/components/profile/profile-form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import type { Provider } from '@/lib/types';
import { doc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProfilePage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const providerRef = useMemoFirebase(
    () => (user ? doc(firestore, 'providers', user.uid) : null),
    [user, firestore]
  );
  const { data: currentProvider, isLoading } = useDoc<Provider>(providerRef);

  return (
    <AuthGuard requiredRole="provider">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Edit Your Profile</CardTitle>
              <CardDescription>
                Keep your information up to date to attract more customers.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading || !currentProvider ? (
                <ProfileFormSkeleton />
              ) : (
                <ProfileForm provider={currentProvider} />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthGuard>
  );
}

function ProfileFormSkeleton() {
    return (
        <div className='space-y-8'>
            <Skeleton className='h-20 w-full' />
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <Skeleton className='h-10 w-full' />
                <Skeleton className='h-10 w-full' />
                <Skeleton className='h-10 w-full' />
                <Skeleton className='h-10 w-full' />
            </div>
            <Skeleton className='h-24 w-full' />
            <Skeleton className='h-10 w-full' />
            <Skeleton className='h-10 w-32' />
        </div>
    )
}
