import { type ComponentProps } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

type ButtonProps = ComponentProps<typeof Button>;

type Props = ButtonProps & {
    isLoading?: boolean;
    loadingText?: string;
};

export function LoadingButton({
    isLoading = false,
    loadingText,
    disabled,
    children,
    className,
    ...rest
}: Props) {
    return (
        <Button
            {...rest}
            disabled={disabled || isLoading}
            aria-busy={isLoading || undefined}
            className={cn(className)}
        >
            {isLoading && <Spinner aria-hidden />}
            <span>{isLoading && loadingText ? loadingText : children}</span>
        </Button>
    );
}
