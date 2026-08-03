import { AriaAttributes, ComponentProps } from 'react';
import { cn } from '../..';
import { Search } from 'lucide-react';

import { Input } from '../input';

export interface DataTableSearchProps extends Omit<ComponentProps<'input'>, 'type'> {
  iconAriaAttributes?: AriaAttributes;
}

export const DataTableSearch = ({
  iconAriaAttributes,
  className,
  ...inputProps
}: DataTableSearchProps) => {
  return (
    <div className="relative">
      <Search
        className={cn('text-muted-foreground absolute top-2.5 left-2.5 h-3.5 w-3.5', className)}
        {...iconAriaAttributes}
      />
      <Input {...inputProps} className="h-8 w-64 pl-8" />
    </div>
  );
};
