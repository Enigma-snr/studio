'use client';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import type { Customer, Provider } from '@/lib/types';
import { placeholderImages } from '@/lib/placeholder-images';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import Link from 'next/link';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
  role: z.enum(['customer', 'provider'], {
    required_error: 'You need to select a role.',
  }),
  category: z.string().optional(),
  photoURL: z.any().optional(),
});

export function SignUpForm() {
  const auth = useAuth();
  const firestore = useFirestore();
  const [isLoading, setIsLoading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'customer',
    },
  });

  const role = form.watch('role');

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
        form.setValue('photoURL', file);
      };
      reader.readAsDataURL(file);
    }
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (values.role === 'provider' && (!values.category || !values.photoURL)) {
        toast({
            variant: 'destructive',
            title: 'Missing Information',
            description: 'Please provide your job category and upload a profile photo.',
        });
        return;
    }
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );
      const user = userCredential.user;

      // This part would handle the actual upload to Firebase Storage
      // For now, we'll use a placeholder or the preview URL if available
      const photoURL = photoPreview || (values.role === 'provider'
        ? placeholderImages.find(p => p.id === 'plumber-1')?.imageUrl
        : placeholderImages.find(p => p.id === 'user-1')?.imageUrl) || '';

      // 1. Update Firebase Auth Profile
      await updateProfile(user, {
        displayName: values.name,
        photoURL: photoURL,
      });

      const userDocRef = doc(firestore, 'users', user.uid);

      // 2. Create user document in Firestore
      if (values.role === 'customer') {
        const customerDocRef = doc(firestore, 'customers', user.uid);
        const newCustomer: Customer = {
          uid: user.uid,
          id: user.uid,
          name: values.name,
          displayName: values.name,
          email: user.email!,
          photoURL: photoURL,
          role: 'customer',
        };
        setDocumentNonBlocking(customerDocRef, newCustomer, { merge: true });
        setDocumentNonBlocking(userDocRef, { role: 'customer', ...newCustomer }, { merge: true });


      } else if (values.role === 'provider') {
        const providerDocRef = doc(firestore, 'providers', user.uid);
        const newProvider: Provider = {
          uid: user.uid,
          id: user.uid,
          name: values.name,
          displayName: values.name,
          email: user.email!,
          photoURL: photoURL,
          role: 'provider',
          category: values.category || 'Uncategorized',
          location: 'Not specified',
          rating: 0,
          reviews: 0,
          bio: 'I am a new service provider!',
          specialties: [],
        };
        setDocumentNonBlocking(providerDocRef, newProvider, { merge: true });
        setDocumentNonBlocking(userDocRef, { role: 'provider', ...newProvider }, { merge: true });
      }

      toast({
        title: 'Account Created',
        description: "You've been successfully signed up.",
      });
      router.push('/dashboard');
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        toast({
            variant: "destructive",
            title: "Email Already in Use",
            description: (
            <span>
                This email is already taken. Please{' '}
                <Link href="/" className="underline font-bold">
                log in
                </Link>{' '}
                or use a new email.
            </span>
            ),
        });
      } else {
        toast({
            variant: 'destructive',
            title: 'Sign Up Failed',
            description: error.message,
        });
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>I am a...</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-col space-y-1"
                >
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="customer" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Customer (Looking for a service)
                    </FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="provider" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Provider (Offering a service)
                    </FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="you@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {role === 'provider' && (
          <>
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Job Category</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Plumber, Electrician" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="photoURL"
              render={() => (
                <FormItem>
                    <FormLabel>Profile Photo</FormLabel>
                    <div className="flex items-center gap-6">
                        <Avatar className="h-20 w-20">
                            <AvatarImage src={photoPreview || undefined} alt="Profile photo preview" />
                            <AvatarFallback>
                                <Upload />
                            </AvatarFallback>
                        </Avatar>
                        <FormControl>
                             <Button asChild variant="outline">
                                <label htmlFor="photo-upload" className="cursor-pointer">
                                     <Upload className="mr-2 h-4 w-4" />
                                    Upload Photo
                                </label>
                            </Button>
                        </FormControl>
                        <Input id="photo-upload" type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                    </div>
                    <FormMessage />
                </FormItem>
              )}
            />
          </>
        )}
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Create Account
        </Button>
      </form>
    </Form>
  );
}
