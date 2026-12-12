"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import Image from "next/image";
import { projects, type Project } from "@/components/projects-data";

/*
 * Projects shown as folders on a desktop: drag them anywhere, click to
 * select, double-click (or double-tap) to open. A right-click menu (press and
 * hold on touch screens) offers Open, View and Refresh.
 */

export const shortTitle = (p: Project) => p.short ?? p.title.split("—")[0].trim();

export function FolderIcon({ p, color }: { p: Project; color: string }) {
  const back = `color-mix(in srgb, ${color} 72%, black)`;
  const flapLit = `color-mix(in srgb, ${color} 93%, white)`;
  const flapShade = `color-mix(in srgb, ${color} 85%, black)`;
  const grad = `flap-${p.id}`;
  // A third sheet in the stack means there is more than one picture inside
  const deep = p.images.length > 1;
  return (
    // The folder is deeper than it is wide, so a good half of the page inside
    // clears the flap instead of a thin strip
    <div className="relative h-[103px] w-[112px]">
      {/* Back of the folder, with its tab */}
      <svg className="absolute inset-0" viewBox="0 0 96 88" aria-hidden>
        <path d="M6 2h24a4 4 0 0 1 3 1.4L39 10h51a6 6 0 0 1 6 6v66a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6z" fill={back} />
      </svg>

      {/* What is filed inside: a small stack of pages, the top one the project
          itself. That top sheet carries the shared layout id, so opening the
          project lifts this very page out of the folder and grows it into the
          window — and files it back afterwards. The sheets underneath stay
          behind in the folder while it is gone. */}
      <div className="absolute top-[7px] right-[11px] left-[11px] h-[62px] transition-transform duration-300 ease-out group-hover:-translate-y-[9px]">
        {deep && (
          <div className="absolute inset-0 origin-bottom rotate-[-5deg] rounded-[4px] bg-ui-paper shadow-[0_1px_3px_rgba(16,24,40,0.22)] transition-transform duration-300 ease-out group-hover:rotate-[-9deg]" />
        )}
        <div className="absolute inset-0 origin-bottom rotate-[3.5deg] rounded-[4px] bg-ui-paper shadow-[0_1px_3px_rgba(16,24,40,0.22)] transition-transform duration-300 ease-out group-hover:rotate-[7deg]" />
        <motion.div
          layoutId={`shot-${p.id}`}
          className="relative h-full w-full overflow-hidden rounded-[4px] bg-ui-paper shadow-[0_2px_7px_rgba(16,24,40,0.26)] ring-1 ring-black/10"
        >
          {p.images.length > 0 ? (
            <Image src={p.images[0]} alt="" fill sizes="112px" className="object-cover" draggable={false} />
          ) : (
            // No screenshot yet, so a page with a heading and a few lines on it
            <div className="flex h-full flex-col gap-[5px] p-[7px]">
              <div className="h-[5px] w-[58%] rounded-[1px]" style={{ background: color }} />
              {[100, 86, 94, 62].map((w, i) => (
                <div key={i} className="h-[3px] rounded-[1px] bg-ui-rule" style={{ width: `${w}%` }} />
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Front flap */}
      <svg className="absolute inset-0" viewBox="0 0 96 88" aria-hidden>
        <defs>
          <linearGradient id={grad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={flapLit} />
            <stop offset="1" stopColor={flapShade} />
          </linearGradient>
        </defs>
        <path d="M0 50a6 6 0 0 1 6-6h84a6 6 0 0 1 6 6v32a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z" fill={`url(#${grad})`} />
        <path d="M6 45.5h84" stroke="#fff" strokeOpacity="0.5" strokeWidth="1" />
      </svg>
    </div>
  );
}

export function ProjectDesktop({
  items,
  onOpen,
  onMenu,
  folderColor = "#8fb4e0",
  labelSize = "17px",
  refreshKey = 0,
}: {
  /** The projects to lay out as folders */
  items: Project[];
  onOpen: (p: Project) => void;
  onMenu: (x: number, y: number, p?: Project) => void;
  folderColor?: string;
  labelSize?: string;
  /** Bump to send every dragged folder gliding back to its place */
  refreshKey?: number;
}) {
  // Folders can be dragged anywhere on the page, but not off it
  const page = useRef<HTMLElement | null>(null);
  useEffect(() => {
    page.current = document.body;
  }, []);

  const [selected, setSelected] = useState<number | null>(null);

  // Refresh clears the selection; each folder glides home on its own (see Folder)
  useEffect(() => {
    if (refreshKey) setSelected(null);
  }, [refreshKey]);

  // Clicking anywhere else on the page clears the selection
  useEffect(() => {
    if (selected === null) return;
    const clear = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest?.("[data-folder]")) setSelected(null);
    };
    window.addEventListener("pointerdown", clear);
    return () => window.removeEventListener("pointerdown", clear);
  }, [selected]);

  const [top, setTop] = useState<number | null>(null);
  const lastTap = useRef<{ id: number; t: number } | null>(null);
  const highlight = `color-mix(in srgb, ${folderColor} 80%, black)`;

  // Click selects, a second click soon after opens. Works for mouse and touch.
  const tap = (p: Project, now: number) => {
    if (lastTap.current?.id === p.id && now - lastTap.current.t < 400) {
      lastTap.current = null;
      onOpen(p);
      return;
    }
    lastTap.current = { id: p.id, t: now };
    setSelected(p.id);
  };

  return (
    <div className="relative select-none">
      {/* auto-fit, not auto-fill: the columns that hold folders share the full
          width evenly, instead of leaving an empty track at the end of a row */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(136px,1fr))] content-start gap-y-8 lg:grid-cols-6">
        {items.map((p) => {
          const isSel = selected === p.id;
          return (
            <Folder
              key={p.id}
              refreshKey={refreshKey}
              data-folder={p.id}
              drag
              dragConstraints={page}
              dragMomentum={false}
              dragElastic={0.05}
              whileDrag={{ scale: 1.06 }}
              onDragStart={() => {
                setTop(p.id);
                setSelected(p.id);
              }}
              onTap={(e) => tap(p, e.timeStamp)}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setSelected(p.id);
                onMenu(e.clientX, e.clientY, p);
              }}
              onKeyDown={(e) => e.key === "Enter" && onOpen(p)}
              tabIndex={0}
              role="button"
              aria-label={`${p.title}. Double-click to open.`}
              className="group relative flex w-[130px] cursor-grab touch-none flex-col items-center gap-2 justify-self-center rounded-lg p-2 outline-none [-webkit-touch-callout:none] focus-visible:ring-2 focus-visible:ring-focus active:cursor-grabbing"
              zIndex={top === p.id ? 20 : 1}
              background={isSel ? "rgba(255,255,255,0.18)" : undefined}
            >
              <FolderIcon p={p} color={folderColor} />
              {/* two lines of room either way, so every folder is the same height */}
              <span
                className={`hand line-clamp-2 min-h-[2.4em] rounded px-1.5 text-center leading-[1.2] ${isSel ? "text-ui-paper" : "text-ink"}`}
                style={{ fontSize: labelSize, background: isSel ? highlight : undefined }}
              >
                {shortTitle(p)}
              </span>
            </Folder>
          );
        })}
      </div>
    </div>
  );
}

/**
 * One draggable folder. Its drag offset lives in its own motion values, so
 * Refresh can spring it back to its spot in the grid instead of jumping.
 */
function Folder({
  refreshKey,
  zIndex,
  background,
  ...props
}: React.ComponentProps<typeof motion.div> & {
  refreshKey: number;
  zIndex: number;
  background?: string;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useEffect(() => {
    if (!refreshKey) return;
    const spring = { type: "spring", stiffness: 170, damping: 22, mass: 0.9 } as const;
    const ax = animate(x, 0, spring);
    const ay = animate(y, 0, spring);
    return () => {
      ax.stop();
      ay.stop();
    };
  }, [refreshKey, x, y]);

  return <motion.div {...props} style={{ x, y, zIndex, background }} />;
}

/**
 * Press and hold on a touch screen to open the menu (iPhones never send a
 * right-click). Cancelled as soon as the finger moves, so scrolling and
 * dragging folders still work.
 */
export function useLongPress(onLongPress: (x: number, y: number, target: HTMLElement) => void) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const start = useRef({ x: 0, y: 0 });
  const cancel = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => cancel, []);
  return {
    onPointerDown: (e: ReactPointerEvent) => {
      if (e.pointerType !== "touch") return;
      cancel();
      start.current = { x: e.clientX, y: e.clientY };
      const target = e.target as HTMLElement;
      timer.current = setTimeout(() => onLongPress(start.current.x, start.current.y, target), 550);
    },
    onPointerMove: (e: ReactPointerEvent) => {
      if (!timer.current) return;
      if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 8) cancel();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
  };
}

/** Find the project a long-press or right-click landed on, if any. */
export function projectAt(el: HTMLElement): Project | undefined {
  const id = el.closest("[data-folder]")?.getAttribute("data-folder");
  return id ? projects.find((p) => String(p.id) === id) : undefined;
}

/* ---------- Right-click menu ---------- */

export type MenuState = { x: number; y: number; project?: Project } | null;

function MenuItem({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left hover:bg-ui-wash"
    >
      {children}
    </button>
  );
}

export function ContextMenu<V extends string>({
  menu,
  views,
  current,
  onClose,
  onOpen,
  onRefresh,
  onView,
}: {
  menu: NonNullable<MenuState>;
  views: Record<V, string>;
  current: V;
  onClose: () => void;
  onOpen: (p: Project) => void;
  onRefresh: () => void;
  onView: (v: V) => void;
}) {
  const [viewOpen, setViewOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (ref.current && e.target instanceof Node && ref.current.contains(e.target)) return;
      onClose();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", key);
    window.addEventListener("scroll", onClose);
    window.addEventListener("resize", onClose);
    return () => {
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", key);
      window.removeEventListener("scroll", onClose);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose]);

  const keys = Object.keys(views) as V[];
  const W = 190;
  const SUB = 190;
  const left = Math.max(8, Math.min(menu.x, window.innerWidth - W - 8));
  const top = Math.min(menu.y, window.innerHeight - 150);
  // Open the View submenu to the left, or below on narrow screens, when there's no room on the right
  const narrow = window.innerWidth < W + SUB + 24;
  const subOnLeft = !narrow && left + W + SUB > window.innerWidth - 8;
  // Lift the submenu if it would run off the bottom of the screen
  const SUB_H = keys.length * 32 + 14;
  const viewY = top + 6 + (menu.project ? 39 : 0);
  const subTop = narrow ? 34 : Math.min(-6, window.innerHeight - 8 - SUB_H - viewY);
  const box = "rounded-xl border border-ui-line bg-ui-paper/96 p-1.5 shadow-2xl backdrop-blur-xl";
  const subStyle: CSSProperties = narrow
    ? { width: SUB, top: subTop, left: 0 }
    : { width: SUB, top: subTop, [subOnLeft ? "right" : "left"]: W - 6 };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.12 }}
      onContextMenu={(e) => e.preventDefault()}
      className={`fixed z-[90] text-[13px] text-ui-ink ${box}`}
      style={{ left, top, width: W, fontFamily: "var(--font-inter), system-ui, sans-serif", letterSpacing: 0 }}
    >
      {menu.project && (
        <>
          <MenuItem onClick={() => { onOpen(menu.project!); onClose(); }}>
            Open “{shortTitle(menu.project)}”
          </MenuItem>
          <div className="my-1 h-px bg-ui-line" />
        </>
      )}
      <div className="relative" onMouseEnter={() => setViewOpen(true)} onMouseLeave={() => setViewOpen(false)}>
        <MenuItem onClick={() => setViewOpen((v) => !v)}>
          <span className="flex-1">View</span>
          <span className="text-ui-faint">›</span>
        </MenuItem>
        {viewOpen && (
          <div className={`absolute z-10 ${box}`} style={subStyle}>
            {keys.map((k) => (
              <MenuItem key={k} onClick={() => { onView(k); onClose(); }}>
                <span className="w-4 text-center">{k === current ? "✓" : ""}</span>
                {views[k]}
              </MenuItem>
            ))}
          </div>
        )}
      </div>
      <MenuItem onClick={() => { onRefresh(); onClose(); }}>Refresh</MenuItem>
    </motion.div>
  );
}
