import { ButtonHTMLAttributes, forwardRef } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={cn(
                    'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none',
                    {
                        'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/30': variant === 'primary',
                        'bg-gray-800 text-gray-100 hover:bg-gray-700 border border-gray-700': variant === 'secondary',
                        'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/30': variant === 'danger',
                        'bg-transparent text-gray-400 hover:text-white hover:bg-white/5': variant === 'ghost',

                        'h-8 px-3 text-sm': size === 'sm',
                        'h-10 px-4 text-base': size === 'md',
                        'h-12 px-6 text-lg': size === 'lg',
                    },
                    className
                )}
                {...props}
            />
        );
    }
);
Button.displayName = 'Button';

export { Button, cn };
