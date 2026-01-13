import AuthGuard from '@/components/auth/auth-guard';
import { ProfileForm } from '@/components/profile/profile-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { mockProviders } from '@/lib/mock-data';

export default function ProfilePage() {
  // In a real app, you'd fetch the current user's provider data
  const currentProvider = mockProviders[0];

  return (
    <AuthGuard requiredRole="provider">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className='font-headline'>Edit Your Profile</CardTitle>
              <CardDescription>
                Keep your information up to date to attract more customers.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProfileForm provider={currentProvider} />
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthGuard>
  );
}
