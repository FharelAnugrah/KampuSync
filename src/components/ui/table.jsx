import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function Table({ className, fixed = true, ...props }) {
    return (
        <div className="w-full max-w-full overflow-x-auto lg:overflow-x-visible">
            <table
                className={cn(
                    "w-full max-w-full border-collapse text-left text-sm",
                    fixed && "table-fixed",
                    className
                )}
                {...props}
            />
        </div>
    );
}

export function TableColGroup({ columns }) {
    return (
        <colgroup>
            {columns.map((col, idx) => (
                <col key={col.key ?? idx} className={col.className} />
            ))}
        </colgroup>
    );
}

export function TableHeader({ className, ...props }) {
    return (
        <thead
            className={cn(
                "border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]",
                className
            )}
            {...props}
        />
    );
}

export function TableBody({ className, ...props }) {
    return (
        <tbody
            className={cn(
                "divide-y divide-[#E2E8F0] bg-white [&_tr:hover]:bg-[#F8FAFC]/80",
                className
            )}
            {...props}
        />
    );
}

export function TableRow({ className, ...props }) {
    return <tr className={cn("transition-colors", className)} {...props} />;
}

export function TableHead({ className, ...props }) {
    return (
        <th
            className={cn(
                "h-10 whitespace-nowrap px-2.5 py-2.5 text-left align-middle text-[11px] font-semibold uppercase tracking-wide text-[#64748B] first:pl-4 last:pr-4 xl:px-3.5 xl:first:pl-5 xl:last:pr-5",
                className
            )}
            {...props}
        />
    );
}

export function TableCell({ className, ...props }) {
    return (
        <td
            className={cn(
                "px-2.5 py-3 text-left align-middle text-[13px] leading-5 text-[#172033] first:pl-4 last:pr-4 xl:px-3.5 xl:text-sm xl:first:pl-5 xl:last:pr-5",
                className
            )}
            {...props}
        />
    );
}

export function TableToolbar({ children, action, className }) {
    return (
        <div
            className={cn(
                "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
                className
            )}
        >
            <div className="flex flex-1 flex-wrap items-center gap-2.5">{children}</div>
            {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
        </div>
    );
}

export function TableTwoLineCell({
    primary,
    secondary,
    primaryTitle,
    secondaryTitle,
    primaryClassName,
    secondaryClassName,
    className,
}) {
    const pTitle = primaryTitle ?? (typeof primary === "string" ? primary : undefined);
    const sTitle = secondaryTitle ?? (typeof secondary === "string" ? secondary : undefined);
    return (
        <div className={cn("min-w-0", className)}>
            <p
                className={cn("line-clamp-2 font-medium leading-snug text-[#172033]", primaryClassName)}
                title={pTitle}
            >
                {primary}
            </p>
            {secondary ? (
                <p
                    className={cn("mt-0.5 truncate text-xs leading-4 text-[#64748B]", secondaryClassName)}
                    title={sTitle}
                >
                    {secondary}
                </p>
            ) : null}
        </div>
    );
}

export function TableActionsCell({ children, className }) {
    return (
        <TableCell className={cn("text-left whitespace-nowrap", className)}>
            <div className="inline-flex items-center justify-start gap-1 whitespace-nowrap xl:gap-1.5 [&_button]:h-7 [&_button]:px-1.5 [&_button]:text-[11px] xl:[&_button]:px-2.5 xl:[&_button]:text-xs">
                {children}
            </div>
        </TableCell>
    );
}

export function TableMobileList({ children, className }) {
    return (
        <div className={cn("divide-y divide-[#E2E8F0] sm:hidden", className)}>
            {children}
        </div>
    );
}

export function TableMobileCard({ title, subtitle, badge, meta, actions, className }) {
    return (
        <div className={cn("space-y-2.5 p-4", className)}>
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold leading-snug text-[#172033]">{title}</p>
                    {subtitle ? (
                        <p className="mt-0.5 truncate text-xs text-[#64748B]" title={typeof subtitle === "string" ? subtitle : undefined}>
                            {subtitle}
                        </p>
                    ) : null}
                </div>
                {badge ? <div className="shrink-0">{badge}</div> : null}
            </div>
            {meta ? <div className="space-y-1 text-xs text-[#475569]">{meta}</div> : null}
            {actions ? (
                <div className="flex flex-wrap items-center justify-start gap-2 pt-1">
                    {actions}
                </div>
            ) : null}
        </div>
    );
}

export function TablePagination({
    showingCount,
    totalCount,
    itemLabel = "data",
    page,
    totalPages,
    disabled = false,
    onPrev,
    onNext,
    className,
}) {
    return (
        <div
            className={cn(
                "flex flex-col items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs text-[#64748B] sm:flex-row sm:px-5",
                className
            )}
        >
            <span>
                Menampilkan {showingCount} dari {totalCount} {itemLabel} (Halaman {page} dari {totalPages})
            </span>
            <div className="flex items-center gap-1.5">
                <Button
                    size="sm"
                    variant="outline"
                    disabled={page <= 1 || disabled}
                    onClick={onPrev}
                >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Sebelumnya
                </Button>
                <span
                    aria-current="page"
                    className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-primary px-2.5 text-xs font-semibold text-white shadow-2xs"
                >
                    {page}
                </span>
                <Button
                    size="sm"
                    variant="outline"
                    disabled={page >= totalPages || disabled}
                    onClick={onNext}
                >
                    Berikutnya
                    <ChevronRight className="h-3.5 w-3.5" />
                </Button>
            </div>
        </div>
    );
}
