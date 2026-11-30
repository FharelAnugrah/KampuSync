import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

const FULL_HEIGHT_CLASSES = {
    xs: "h-6",
    sm: "h-8",
    md: "h-10",
    lg: "h-12",
};

const MARK_HEIGHT_CLASSES = {
    xs: "h-6",
    sm: "h-8",
    md: "h-10",
    lg: "h-12",
};

/**
 * Official Kampusync brand logo using assets from `/public`.
 * Supports full wordmark (`Logo-Kampusync.svg`) and icon-only mark (`Favicon-Kampusync.svg`).
 * On dark navy surfaces (`variant="inverse"` / `"mark-inverse"`), renders directly with transparent
 * background by brightening `#0D1F4B` paths to crisp white while preserving `#D0A600` gold.
 */
export function KampusyncLogo({
    size = "md",
    variant = "default",
    showTagline = false,
    priority = false,
    className,
    imgClassName,
}) {
    const rawId = React.useId();
    const filterId = `kampusync-inv-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const isInverse = variant === "inverse" || variant === "mark-inverse";
    const isMark = variant === "mark" || variant === "mark-inverse";

    const filterSvg = isInverse ? (
        <svg
            aria-hidden="true"
            focusable="false"
            className="pointer-events-none absolute h-0 w-0 overflow-hidden"
        >
            <defs>
                <filter id={filterId} colorInterpolationFilters="sRGB">
                    <feColorMatrix
                        type="matrix"
                        values="1 0 3.227 0 0  0 1 2.987 0 0  0 0 3.4 0 0  0 0 0 1 0"
                    />
                </filter>
            </defs>
        </svg>
    ) : null;

    if (isMark) {
        return (
            <span className={cn("inline-flex shrink-0 items-center", className)}>
                {filterSvg}
                <Image
                    src="/Favicon-Kampusync.svg"
                    alt="Kampusync"
                    width={909}
                    height={860}
                    unoptimized
                    priority={priority}
                    style={isInverse ? { filter: `url(#${filterId})` } : undefined}
                    className={cn(
                        "w-auto shrink-0 object-contain select-none",
                        MARK_HEIGHT_CLASSES[size] ?? MARK_HEIGHT_CLASSES.md,
                        imgClassName
                    )}
                />
            </span>
        );
    }

    return (
        <span className={cn("inline-flex flex-col items-start", className)}>
            {filterSvg}
            <Image
                src="/Logo-Kampusync.svg"
                alt="Kampusync"
                width={4207}
                height={860}
                unoptimized
                priority={priority}
                style={isInverse ? { filter: `url(#${filterId})` } : undefined}
                className={cn(
                    "w-auto shrink-0 object-contain select-none",
                    FULL_HEIGHT_CLASSES[size] ?? FULL_HEIGHT_CLASSES.md,
                    imgClassName
                )}
            />
            {showTagline ? (
                <span
                    className={cn(
                        "mt-1 text-xs font-medium",
                        isInverse ? "text-[#CBD5E1]" : "text-[#64748B]"
                    )}
                >
                    One Campus, Connected Academics.
                </span>
            ) : null}
        </span>
    );
}
