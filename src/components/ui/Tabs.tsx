import React, { useState } from 'react';
import type { ReactNode } from 'react';
import clsx from 'clsx';

interface TabsProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
  className?: string;
}

export function Tabs({
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  children,
  className,
}: TabsProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const value = controlledValue !== undefined ? controlledValue : internalValue;

  const handleValueChange = (newValue: string) => {
    if (controlledValue === undefined) {
      setInternalValue(newValue);
    }
    onValueChange?.(newValue);
  };

  return (
    <div className={className}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement<any>, {
            currentValue: value,
            onValueChange: handleValueChange,
          });
        }
        return child;
      })}
    </div>
  );
}

interface TabsListProps {
  children: ReactNode;
  className?: string;
}

export function TabsList({ children, className }: TabsListProps) {
  return (
    <div
      className={clsx(
        'inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white p-1',
        className
      )}
      role="tablist"
    >
      {children}
    </div>
  );
}

interface TabsTriggerProps {
  value: string;
  children: ReactNode;
  className?: string;
  currentValue?: string;
  onValueChange?: (value: string) => void;
}

export function TabsTrigger({
  value,
  children,
  className,
  currentValue,
  onValueChange,
}: TabsTriggerProps) {
  const isActive = currentValue === value;

  return (
    <button
      role="tab"
      aria-selected={isActive}
      onClick={() => onValueChange?.(value)}
      className={clsx(
        'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
        isActive
          ? 'bg-blue-50 text-blue-700 shadow-sm'
          : 'text-gray-600 hover:text-gray-900',
        className
      )}
    >
      {children}
    </button>
  );
}

interface TabsContentProps {
  value: string;
  children: ReactNode;
  className?: string;
  currentValue?: string;
}

export function TabsContent({
  value,
  children,
  className,
  currentValue,
}: TabsContentProps) {
  if (currentValue !== value) return null;

  return (
    <div
      role="tabpanel"
      className={clsx('mt-2 animate-in fade-in-50', className)}
    >
      {children}
    </div>
  );
}
