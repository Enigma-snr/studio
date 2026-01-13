import { SERVICE_CATEGORIES } from '@/lib/constants';
import { Button } from '../ui/button';
import { ScrollArea, ScrollBar } from '../ui/scroll-area';

interface CategoryFiltersProps {
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
}

export function CategoryFilters({
  selectedCategory,
  setSelectedCategory,
}: CategoryFiltersProps) {
  const allCategories = [{ id: 'All', name: 'All', icon: () => null }, ...SERVICE_CATEGORIES];

  return (
    <ScrollArea className="w-full whitespace-nowrap">
      <div className="flex w-max space-x-2 pb-4">
        {allCategories.map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.name ? 'default' : 'outline'}
            onClick={() => setSelectedCategory(category.name)}
          >
            {category.name}
          </Button>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
