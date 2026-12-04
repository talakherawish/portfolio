"use client";

import { useState, useRef, useCallback, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useInView } from "framer-motion";
import Image from "next/image";
import { projects, type Project } from "@/components/projects-data";
import {
  ContextMenu,
  ProjectDesktop,
  projectAt,
  useLongPress,
  type MenuState,
} from "@/components/ProjectDesktop";

export { projects, type Project } from "@/components/projects-data";

function GitHubIcon() {
  return (
    <svg aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="text-muted transition-colors hover:text-ink"
    >
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function LiveIcon() {
  return (
    <svg aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-muted transition-colors hover:text-ink"
    >
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

function ProjectCard({
  project,
  onOpen,
}: {
  project: Project;
  onOpen: () => void;
}) {
  return (
    <motion.div
      className="stock group flex h-full cursor-pointer flex-col overflow-hidden"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      onClick={onOpen}
    >
      {/* The picture carries the shared layout id: it is the thing that grows
          into the window and shrinks back into the card */}
      <motion.div
        layoutId={`shot-${project.id}`}
        className="relative aspect-[4/3] overflow-hidden"
      >
        {project.images.length > 0 ? (
          <Image
            src={project.images[0]}
            alt={project.title}
            fill
            quality={90}
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-paper-2 px-8 text-center">
            <span className="font-display text-3xl font-light leading-tight text-ink">
              {project.title}
            </span>
            <span className="hand text-lg text-muted">
              screenshots coming soon
            </span>
          </div>
        )}
      </motion.div>
      <div className="px-6 py-5">
        <div className="flex items-center justify-between">
          <h3 className="text-title">
            {project.title}
          </h3>
          <div className="flex items-center gap-2">
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                aria-label={`Live demo for ${project.title}`}
              >
                <LiveIcon />
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                aria-label={`GitHub repository for ${project.title}`}
              >
                <GitHubIcon />
              </a>
            )}
          </div>
        </div>
        <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-ink-2">
          {project.description}
        </p>
      </div>
    </motion.div>
  );
}

export function ProjectModal({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const [currentImage, setCurrentImage] = useState(0);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [handleKeyDown]);

  return (
    // No animation of its own: it is here so AnimatePresence waits for the
    // backdrop and the window to finish leaving.
    <motion.div className="fixed inset-0 z-[70] flex items-center justify-center px-4">
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-ink/40"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      />

      {/* The window. It has no transform of its own, so the picture inside can
          travel cleanly from the card it came from and back again. */}
      <motion.div
        className="stock relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 flex h-11 w-11 items-center justify-center rounded-[3px] border border-ink/30 bg-card text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
          aria-label="Close modal"
        >
          <svg aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M1 1l12 12M13 1L1 13" />
          </svg>
        </button>

        {/* Image carousel — the same picture that was in the card, grown */}
        {project.images.length > 0 && (
          <motion.div
            layoutId={`shot-${project.id}`}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="relative aspect-[16/10] overflow-hidden"
          >
            <Image
              src={project.images[currentImage]}
              alt={`${project.title} screenshot ${currentImage + 1}`}
              fill
              quality={95}
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 672px"
            />
            {project.images.length > 1 && (
              <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                {project.images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImage(i)}
                    className={`h-2 w-2 rounded-full transition-colors ${
                      i === currentImage
                        ? "bg-white w-6"
                        : "bg-white/50 hover:bg-white/70"
                    }`}
                    aria-label={`View image ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Content */}
        <div className="p-8 sm:p-10">
          <h3 className="text-[length:var(--text-display-s)] font-light leading-[1.05]">{project.title}</h3>

          <div className="mt-5 space-y-4 text-[17px] leading-relaxed text-ink-2">
            {project.description.split("\n\n").map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-1 border-t border-rule pt-4">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="text-sm text-muted"
              >
                {tech}
              </span>
            ))}
          </div>

          {(project.live || project.github) && (
            <div className="mt-8 flex flex-wrap gap-6">
              {project.live && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta"
                >
                  <span className="cta-label">View live</span>
                  <svg
                    aria-hidden="true"
                    className="cta-arrow"
                    width="22"
                    height="10"
                    viewBox="0 0 22 10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M0 5h20M16 1l4 4-4 4" />
                  </svg>
                </a>
              )}
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link self-center"
                >
                  GitHub
                </a>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// How visitors can view the projects (right-click → View)
const VIEWS = {
  desktop: "Desktop",
  carousel: "Sideways scroll",
  grid3: "Three-column cards",
} as const;
type View = keyof typeof VIEWS;

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [view, setView] = useState<View>("desktop");
  const [menu, setMenu] = useState<MenuState>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  // The menu and popup render at the top of the page, above the navigation
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const openMenu = (x: number, y: number, project?: Project) =>
    setMenu({ x, y, project });
  const longPress = useLongPress((x, y, target) =>
    openMenu(x, y, projectAt(target)),
  );

  let body;
  if (view === "desktop") {
    body = (
      <ProjectDesktop
        onOpen={setSelectedProject}
        onMenu={openMenu}
        refreshKey={refreshKey}
      />
    );
  } else if (view === "carousel") {
    body = (
      <div className="-mx-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {projects.map((project) => (
          <div key={project.id} className="w-[20rem] shrink-0 snap-start sm:w-[24rem]">
            <ProjectCard
              project={project}
              onOpen={() => setSelectedProject(project)}
            />
          </div>
        ))}
      </div>
    );
  } else {
    body = (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onOpen={() => setSelectedProject(project)}
          />
        ))}
      </div>
    );
  }

  return (
    // Raised above the sections after it, so dragged folders stay on top
    <section id="projects" className="on-sky relative z-10 pt-[var(--section-gap)] pb-[calc(var(--section-gap)+64px)]">
      <div ref={ref} className="container-page">
        <div className="grid grid-cols-1 items-end gap-x-[var(--gap-columns)] gap-y-4 lg:grid-cols-12">
          <h2 className="text-section lg:col-span-6">Projects</h2>
          <p className="hand text-xl leading-snug text-ink-2 lg:col-span-5 lg:col-start-8 lg:text-right">
            <span className="pointer-coarse:hidden">
              {view === "desktop"
                ? "Drag the folders anywhere, double-click to open, right-click for more"
                : "Right-click to change the view"}
            </span>
            <span className="hidden pointer-coarse:inline">
              {view === "desktop"
                ? "Drag the folders anywhere, double-tap to open, press and hold for more"
                : "Press and hold to change the view"}
            </span>
          </p>
        </div>

        <motion.div
          className="mt-14 [-webkit-touch-callout:none]"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
          onContextMenu={(e) => {
            // Leave the browser's own menu on real links
            if ((e.target as HTMLElement).closest("a")) return;
            e.preventDefault();
            openMenu(e.clientX, e.clientY);
          }}
          {...longPress}
        >
          {/* Refresh fades the list and carousel views back in; on the
              desktop view the folders glide back to their places instead */}
          <motion.div
            key={view === "desktop" ? "desktop" : refreshKey}
            initial={{ opacity: refreshKey && view !== "desktop" ? 0 : 1 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {body}
          </motion.div>

        </motion.div>
      </div>

      {mounted && createPortal(
        <>
          {menu && (
            <ContextMenu
          menu={menu}
          views={VIEWS}
          current={view}
          onClose={() => setMenu(null)}
          onOpen={setSelectedProject}
          onRefresh={() => setRefreshKey((k) => k + 1)}
          onView={setView}
            />
          )}
          <AnimatePresence>
            {selectedProject && (
              <ProjectModal
                project={selectedProject}
                onClose={() => setSelectedProject(null)}
              />
            )}
          </AnimatePresence>
        </>,
        document.body,
      )}
    </section>
  );
}
