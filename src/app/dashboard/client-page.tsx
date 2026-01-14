'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import type { Provider } from '@/lib/types';
import { ProviderCard } from '@/components/providers/provider-card';
import { CategoryFilters } from '@/components/providers/category-filters';
import { Search } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

export default function DashboardClient() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  const firestore = useFirestore();
  const providersRef = useMemoFirebase(
    () => (firestore ? collection(firestore, 'providers') : null),
    [firestore]
  );

  const providersQuery = useMemoFirebase(() => {
    if (!providersRef) return null;
    if (selectedCategory === 'All') {
      return providersRef;
    }
    return query(providersRef, where('category', '==', selectedCategory));
  }, [providersRef, selectedCategory]);

  const { data: providers, isLoading } = useCollection<Provider>(providersQuery);

  const filteredProviders =
    providers?.filter((provider) => {
      if (!provider || !provider.name) {
        return false;
      }
      const matchesSearch =
        provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        provider.specialties.some((s) =>
          s.toLowerCase().includes(searchTerm.toLowerCase())
        );
      return matchesSearch;
    }) ?? [];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight font-headline">
            Find Your Pro
          </h1>
          <p className="text-muted-foreground mt-2">
            Search for the best service professionals in your area.
          </p>
        </div>
        <div className="max-w-lg mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by name or specialty (e.g., 'residential wiring')"
              className="pl-10 bg-background/50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div>
          <CategoryFilters
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
          />
        </div>

        {isLoading && (
            <div className="text-center py-16">
                <p className="text-lg font-medium">Loading providers...</p>
            </div>
        )}

        {!isLoading && filteredProviders.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProviders.map((provider) => (
              <ProviderCard key={provider.id} provider={provider} />
            ))}
          </div>
        ) : (
          !isLoading && (
            <div className="text-center py-16">
                <p className="text-lg font-medium">No providers found</p>
                <p className="text-muted-foreground">
                Try adjusting your search or filters.
                </p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
