"use client";
import * as React from "react";
import { Loader2, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/form-controls";

/**
 * Returns a debounced copy of `value` after `delayMs` milliseconds.
 */
export function useDebouncedValue(value, delayMs = 350) {
    const [debounced, setDebounced] = React.useState(value);

    React.useEffect(() => {
        const timer = setTimeout(() => {
            setDebounced(value);
        }, value === "" ? 0 : delayMs);
        return () => clearTimeout(timer);
    }, [value, delayMs]);

    return value === "" ? "" : debounced;
}

/**
 * Reusable live-search input with search icon and clear button.
 */
export function SearchInput({
    value,
    onChange,
    onClear,
    onFocus,
    onKeyDown,
    placeholder = "Cari data...",
    ariaLabel,
    loading = false,
    className,
    inputClassName,
}) {
    const inputRef = React.useRef(null);

    function handleClear() {
        if (onClear) {
            onClear();
        }
        else {
            onChange("");
        }
        inputRef.current?.focus();
    }

    return (
        <div className={cn("relative w-full", className)}>
            <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
            />
            <Input
                ref={inputRef}
                type="search"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onFocus={onFocus}
                onKeyDown={onKeyDown}
                placeholder={placeholder}
                aria-label={ariaLabel ?? placeholder}
                className={cn(
                    "pl-9 [&::-webkit-search-cancel-button]:hidden",
                    (value || loading) && "pr-9",
                    inputClassName
                )}
            />
            {loading ? (
                <Loader2
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary motion-safe:animate-spin"
                    aria-hidden="true"
                />
            ) : value ? (
                <button
                    type="button"
                    onClick={handleClear}
                    aria-label="Hapus kata kunci pencarian"
                    className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#172033]"
                >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
            ) : null}
        </div>
    );
}
