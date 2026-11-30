"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  CheckCheck,
  ChevronDown,
  ClipboardCheck,
  Clock,
  FileText,
  Home,
  Layers,
  LogOut,
  Megaphone,
  Menu,
  QrCode,
  Settings,
  User,
  Users,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { bindTopLayerDialog, closeTopLayer } from "@/lib/top-layer";
import { cn, formatDateTimeID } from "@/lib/utils";
import { SearchInput, useDebouncedValue } from "@/components/ui/search-input";
import { KampusyncLogo } from "@/components/shared/kampusync-logo";
import { getNavGroupsForUser } from "./nav-config";

function NavIcon({ name, className }) {
  const icons = {
    home: <Home className={className} aria-hidden="true" />,
    book: <BookOpen className={className} aria-hidden="true" />,
    calendar: <Calendar className={className} aria-hidden="true" />,
    qr: <QrCode className={className} aria-hidden="true" />,
    award: <Award className={className} aria-hidden="true" />,
    file: <FileText className={className} aria-hidden="true" />,
    megaphone: <Megaphone className={className} aria-hidden="true" />,
    user: <User className={className} aria-hidden="true" />,
    users: <Users className={className} aria-hidden="true" />,
    building: <Building2 className={className} aria-hidden="true" />,
    layers: <Layers className={className} aria-hidden="true" />,
    clock: <Clock className={className} aria-hidden="true" />,
    clipboard: <ClipboardCheck className={className} aria-hidden="true" />,
    chart: <BarChart3 className={className} aria-hidden="true" />,
    settings: <Settings className={className} aria-hidden="true" />,
  };
  return <>{icons[name]}</>;
}

const ROLE_LABELS = {
  ADMIN: "Admin Akademik",
  LECTURER: "Dosen",
  STUDENT: "Mahasiswa",
};

export function PortalShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = React.useState(false);

  // Route-scoped overlay state: automatically closes overlays on navigation without effects
  const [activeOverlay, setActiveOverlay] = React.useState({
    type: null,
    pathname: "",
  });
  const mobileOpen =
    activeOverlay.type === "drawer" && activeOverlay.pathname === pathname;
  const searchOpen =
    activeOverlay.type === "search" && activeOverlay.pathname === pathname;
  const notifOpen =
    activeOverlay.type === "notif" && activeOverlay.pathname === pathname;
  const profileOpen =
    activeOverlay.type === "profile" && activeOverlay.pathname === pathname;

  const [searchQuery, setSearchQuery] = React.useState("");
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  const [notifData, setNotifData] = React.useState({
    items: [],
    loading: false,
    error: null,
    overrideUnread: null,
    propAtOverride: null,
  });

  const unreadCount =
    notifData.propAtOverride === user.unreadNotifications &&
    notifData.overrideUnread !== null
      ? notifData.overrideUnread
      : user.unreadNotifications;

  const drawerRef = React.useRef(null);
  const searchBoxRef = React.useRef(null);
  const notifRef = React.useRef(null);
  const profileRef = React.useRef(null);

  const openOverlay = React.useCallback(
    (type) => {
      setActiveOverlay({ type, pathname });
    },
    [pathname]
  );

  const closeOverlay = React.useCallback(() => {
    setActiveOverlay({ type: null, pathname: "" });
  }, []);

  const navGroups = React.useMemo(() => getNavGroupsForUser(user), [user]);
  const allNavItems = React.useMemo(
    () =>
      navGroups.flatMap((group) =>
        group.items.map((item) => ({
          ...item,
          groupTitle: group.title ?? "Utama",
        }))
      ),
    [navGroups]
  );

  const filteredNavItems = React.useMemo(() => {
    const q = debouncedSearchQuery.trim().toLowerCase();
    if (!q) return allNavItems;
    return allNavItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.groupTitle.toLowerCase().includes(q)
    );
  }, [allNavItems, debouncedSearchQuery]);

  // Close header popovers on Escape
  React.useEffect(() => {
    function handleGlobalKeyDown(event) {
      if (event.key === "Escape") {
        setActiveOverlay((prev) =>
          prev.type === "search" || prev.type === "notif" || prev.type === "profile"
            ? { type: null, pathname: "" }
            : prev
        );
      }
    }
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  // Outside click handler for header popovers
  React.useEffect(() => {
    function handleOutsideClick(event) {
      if (searchOpen && searchBoxRef.current && !searchBoxRef.current.contains(event.target)) {
        closeOverlay();
      }
      if (notifOpen && notifRef.current && !notifRef.current.contains(event.target)) {
        closeOverlay();
      }
      if (
        profileOpen &&
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        closeOverlay();
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [searchOpen, notifOpen, profileOpen, closeOverlay]);

  // Sync native <dialog> for mobile drawer
  React.useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;

    if (mobileOpen) {
      drawer.removeAttribute("data-closing");
      if (!drawer.open) drawer.showModal();
    } else if (drawer.open) {
      void closeTopLayer(drawer);
    }
  }, [mobileOpen]);

  React.useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;
    return bindTopLayerDialog(drawer, closeOverlay);
  }, [closeOverlay]);

  async function loadNotifications() {
    setNotifData((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await apiFetch("/api/notifications");
      setNotifData((prev) => ({
        ...prev,
        items: data.items ?? [],
        loading: false,
        overrideUnread:
          typeof data.unreadCount === "number"
            ? data.unreadCount
            : prev.overrideUnread,
        propAtOverride: user.unreadNotifications,
      }));
    } catch (err) {
      setNotifData((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Gagal memuat notifikasi.",
      }));
    }
  }

  function toggleNotifications() {
    if (notifOpen) {
      closeOverlay();
      return;
    }
    openOverlay("notif");
    void loadNotifications();
  }

  async function handleMarkRead(notificationId) {
    try {
      await apiFetch("/api/notifications", {
        method: "PATCH",
        body: JSON.stringify({ notificationId }),
      });
      setNotifData((prev) => {
        const nextItems = notificationId
          ? prev.items.map((item) =>
              item.id === notificationId ? { ...item, is_read: true } : item
            )
          : prev.items.map((item) => ({ ...item, is_read: true }));
        const nextUnread = notificationId ? Math.max(0, unreadCount - 1) : 0;
        return {
          ...prev,
          items: nextItems,
          overrideUnread: nextUnread,
          propAtOverride: user.unreadNotifications,
        };
      });
      router.refresh();
    } catch {
      // Non-blocking inside preview popover; full page reports explicit error
    }
  }

  function handleSearchKeyDown(event) {
    if (filteredNavItems.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((i) => (i + 1) % filteredNavItems.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex(
        (i) => (i - 1 + filteredNavItems.length) % filteredNavItems.length
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = filteredNavItems[selectedIndex];
      if (target) {
        closeOverlay();
        router.push(target.href);
      }
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  function isActive(href) {
    if (href === "/student" || href === "/lecturer" || href === "/admin") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-4">
        <Link href="/" className="group flex min-w-0 flex-col justify-center">
          <KampusyncLogo
            size="xs"
            priority
            imgClassName="h-6 w-auto transition-transform duration-150 motion-safe:group-hover:scale-[1.02]"
          />
          <span className="mt-1 truncate text-[11px] font-medium leading-none text-[#64748B]">
            {ROLE_LABELS[user.role]}
          </span>
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={closeOverlay}
            aria-label="Tutup navigasi"
            className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#172033]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <nav aria-label="Navigasi Utama" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {navGroups.map((group, idx) => (
          <div key={group.title ?? `group-${idx}`}>
            {group.title ? (
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                {group.title}
              </p>
            ) : null}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={closeOverlay}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150",
                        active
                          ? "bg-primary-light font-semibold text-primary"
                          : "text-[#475569] hover:bg-[#F6F8FB] hover:text-[#172033]"
                      )}
                    >
                      {active ? (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-1.5 left-0 top-1.5 w-[3px] rounded-r-full bg-primary"
                        />
                      ) : null}
                      <NavIcon
                        name={item.icon}
                        className={cn(
                          "h-4 w-4 shrink-0 transition-transform duration-150 motion-safe:group-hover:scale-105",
                          active ? "text-primary" : "text-[#64748B]"
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#E2E8F0] p-3">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#C53030] transition-colors hover:bg-[#FEF2F2] disabled:opacity-50"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{loggingOut ? "Keluar..." : "Keluar"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F8FB]">
      {/* Desktop sidebar */}
      <aside className="no-print hidden w-64 shrink-0 border-r border-[#E2E8F0] bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {/* Mobile navigation drawer using native top-layer <dialog> */}
      <dialog
        ref={drawerRef}
        closedby="any"
        aria-label="Menu navigasi"
        className="kampus-drawer no-print border-r border-[#E2E8F0] bg-white shadow-xl lg:hidden"
      >
        {sidebarContent(true)}
      </dialog>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => openOverlay("drawer")}
              aria-expanded={mobileOpen}
              aria-label="Buka menu navigasi"
              className="shrink-0 rounded-lg p-2 text-[#475569] transition-colors hover:bg-[#F1F5F9] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <Link
              href="/"
              aria-label="Beranda Kampusync"
              className="hidden shrink-0 items-center rounded-lg p-1 transition-opacity hover:opacity-85 sm:inline-flex lg:hidden"
            >
              <KampusyncLogo variant="mark" size="xs" imgClassName="h-7 w-auto" />
            </Link>
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-xs font-medium text-[#64748B]">
                Portal Akademik Terintegrasi
              </p>
              <p className="truncate text-sm font-semibold text-[#172033]">
                {ROLE_LABELS[user.role]}
                {user.student ? ` • ${user.student.nim}` : ""}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* Inline live menu search */}
            <div ref={searchBoxRef} className="relative w-44 sm:w-52 md:w-64">
              <SearchInput
                value={searchQuery}
                onChange={(next) => {
                  setSearchQuery(next);
                  setSelectedIndex(0);
                  if (!searchOpen) {
                    openOverlay("search");
                  }
                }}
                onClear={() => {
                  setSearchQuery("");
                  setSelectedIndex(0);
                }}
                onFocus={() => openOverlay("search")}
                onKeyDown={handleSearchKeyDown}
                placeholder="Cari menu atau layanan..."
                ariaLabel="Cari menu atau layanan akademik"
                inputClassName="h-9 bg-[#F8FAFC] text-xs focus:bg-white"
              />

              {searchOpen ? (
                <div
                  role="region"
                  aria-label="Hasil pencarian menu"
                  className="kampus-popover absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg"
                >
                  <div className="max-h-72 overflow-y-auto">
                    {filteredNavItems.length === 0 ? (
                      <p className="px-3 py-5 text-center text-xs text-[#64748B]">
                        Menu tidak ditemukan untuk &ldquo;{debouncedSearchQuery}&rdquo;.
                      </p>
                    ) : (
                      <ul className="space-y-0.5">
                        {filteredNavItems.map((item, idx) => {
                          const isSelected = idx === selectedIndex;
                          return (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                onClick={() => {
                                  setSearchQuery("");
                                  closeOverlay();
                                }}
                                onMouseEnter={() => setSelectedIndex(idx)}
                                className={cn(
                                  "flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors",
                                  isSelected
                                    ? "bg-primary-light text-primary"
                                    : "text-[#172033] hover:bg-[#F6F8FB]"
                                )}
                              >
                                <span className="flex items-center gap-2.5">
                                  <NavIcon
                                    name={item.icon}
                                    className={cn(
                                      "h-4 w-4",
                                      isSelected ? "text-primary" : "text-[#64748B]"
                                    )}
                                  />
                                  <span className="font-medium">{item.label}</span>
                                </span>
                                <span className="text-[11px] text-[#64748B]">
                                  {item.groupTitle}
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Notifications popover */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={toggleNotifications}
                aria-expanded={notifOpen}
                aria-haspopup="true"
                aria-label="Notifikasi"
                className={cn(
                  "relative inline-flex h-10 w-10 items-center justify-center rounded-lg border bg-white text-[#475569] transition-colors hover:bg-[#F6F8FB] sm:h-9 sm:w-9",
                  notifOpen ? "border-primary text-primary" : "border-[#E2E8F0]"
                )}
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C53030] px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                ) : null}
              </button>

              {notifOpen ? (
                <div
                  role="region"
                  aria-label="Pratinjau Notifikasi"
                  className="kampus-popover absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-[#E2E8F0] bg-white shadow-lg"
                >
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
                    <span className="text-sm font-semibold text-[#172033]">
                      Notifikasi
                    </span>
                    {unreadCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => handleMarkRead()}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Tandai semua
                      </button>
                    ) : null}
                  </div>

                  <div className="max-h-72 divide-y divide-[#E2E8F0] overflow-y-auto">
                    {notifData.loading ? (
                      <div className="space-y-2 p-4" aria-busy="true">
                        <p className="text-xs text-[#64748B]">Memuat notifikasi...</p>
                        <div className="h-3.5 w-2/3 rounded bg-[#F1F5F9]" />
                        <div className="h-3 w-full rounded bg-[#F1F5F9]" />
                      </div>
                    ) : notifData.error ? (
                      <div className="p-4 text-center text-xs text-[#C53030]">
                        <p>{notifData.error}</p>
                        <button
                          type="button"
                          onClick={loadNotifications}
                          className="mt-2 font-medium text-primary hover:underline"
                        >
                          Coba lagi
                        </button>
                      </div>
                    ) : notifData.items.length === 0 ? (
                      <p className="p-5 text-center text-xs text-[#64748B]">
                        Belum ada notifikasi baru.
                      </p>
                    ) : (
                      notifData.items.map((n) => (
                        <div
                          key={n.id}
                          className={cn(
                            "px-4 py-3 transition-colors hover:bg-[#F8FAFC]",
                            !n.is_read && "bg-primary-light/50"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-[#172033]">
                              {n.title}
                            </p>
                            {!n.is_read ? (
                              <span
                                aria-label="Belum dibaca"
                                className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary"
                              />
                            ) : null}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-xs text-[#475569]">
                            {n.message}
                          </p>
                          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#64748B]">
                            <span>{formatDateTimeID(n.created_at)}</span>
                            {n.target_url ? (
                              <Link
                                href={n.target_url}
                                onClick={() => {
                                  if (!n.is_read) void handleMarkRead(n.id);
                                  closeOverlay();
                                }}
                                className="font-medium text-primary hover:underline"
                              >
                                Buka
                              </Link>
                            ) : null}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="border-t border-[#E2E8F0] px-4 py-2.5 text-center">
                    <Link
                      href="/notifications"
                      onClick={closeOverlay}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Lihat semua notifikasi
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Profile menu popover */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() =>
                  profileOpen ? closeOverlay() : openOverlay("profile")
                }
                aria-expanded={profileOpen}
                aria-haspopup="true"
                className={cn(
                  "flex items-center gap-2.5 rounded-lg border bg-white px-2.5 py-1.5 transition-colors hover:bg-[#F6F8FB]",
                  profileOpen ? "border-primary" : "border-[#E2E8F0]"
                )}
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
                  {user.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="max-w-[160px] truncate text-xs font-semibold text-[#172033]">
                    {user.fullName}
                  </p>
                  <p className="max-w-[160px] truncate text-[11px] text-[#64748B]">
                    {user.email}
                  </p>
                </div>
                <ChevronDown
                  className={cn(
                    "hidden h-3.5 w-3.5 text-[#64748B] transition-transform duration-150 sm:block",
                    profileOpen && "rotate-180"
                  )}
                  aria-hidden="true"
                />
              </button>

              {profileOpen ? (
                <div
                  role="menu"
                  aria-label="Menu Profil"
                  className="kampus-popover absolute right-0 mt-2 w-60 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg"
                >
                  <div className="border-b border-[#E2E8F0] px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-[#172033]">
                      {user.fullName}
                    </p>
                    <p className="truncate text-xs text-[#64748B]">{user.email}</p>
                    <p className="mt-1 text-[11px] font-medium text-primary">
                      {ROLE_LABELS[user.role]}
                      {user.student ? ` • ${user.student.nim}` : ""}
                    </p>
                  </div>
                  <div className="py-1">
                    <Link
                      href="/profile"
                      role="menuitem"
                      onClick={closeOverlay}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#172033] transition-colors hover:bg-[#F6F8FB]"
                    >
                      <User className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                      Profil Saya
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#C53030] transition-colors hover:bg-[#FEF2F2] disabled:opacity-50"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      {loggingOut ? "Keluar..." : "Keluar dari Portal"}
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6">
          <div key={pathname} className="portal-page-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
