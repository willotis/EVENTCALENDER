import { EventCategory, CATEGORY_COLORS, CATEGORY_LABELS } from '@/types/event';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface CategoryFilterProps {
  selectedCategories: EventCategory[];
  onCategoryChange: (categories: EventCategory[]) => void;
}

export function CategoryFilter({
  selectedCategories,
  onCategoryChange,
}: CategoryFilterProps) {
  const allCategories = Object.keys(CATEGORY_LABELS) as EventCategory[];

  const toggleCategory = (category: EventCategory) => {
    if (selectedCategories.includes(category)) {
      onCategoryChange(selectedCategories.filter((c) => c !== category));
    } else {
      onCategoryChange([...selectedCategories, category]);
    }
  };

  const selectAll = () => {
    onCategoryChange(allCategories);
  };

  const clearAll = () => {
    onCategoryChange([]);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Categories</CardTitle>
          <div className="flex gap-2 text-xs">
            <button
              onClick={selectAll}
              className="text-primary hover:underline"
            >
              All
            </button>
            <span className="text-muted-foreground">|</span>
            <button
              onClick={clearAll}
              className="text-primary hover:underline"
            >
              None
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {allCategories.map((category) => (
          <div key={category} className="flex items-center gap-3">
            <Checkbox
              id={category}
              checked={selectedCategories.includes(category)}
              onCheckedChange={() => toggleCategory(category)}
            />
            <div
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: CATEGORY_COLORS[category] }}
            />
            <Label
              htmlFor={category}
              className="text-sm cursor-pointer flex-1"
            >
              {CATEGORY_LABELS[category]}
            </Label>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
