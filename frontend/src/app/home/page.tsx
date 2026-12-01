"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useGames } from "@/hooks/use-game-content";
import type { GameId } from "@/types/api";
import { ArrowLeft, ArrowRight, ArrowUpRight, Gamepad2, Layers2, Moon, Sun } from "lucide-react";
import { useThemeStore } from "@/stores/theme-store";

const games: Array<{ id: GameId; name: string; region: "KANTO" | "HOENN"; artwork: string; color: string }> = [
  { id: "firered", name: "FireRed", region: "KANTO", artwork: "/assets/charizard.jpeg", color: "#e85d4e" },
  { id: "leafgreen", name: "LeafGreen", region: "KANTO", artwork: "/assets/venusaur.jpeg", color: "#34c759" },
  { id: "ruby", name: "Ruby", region: "HOENN", artwork: "/assets/groudon.jpeg", color: "#c24d5a" },
  { id: "sapphire", name: "Sapphire", region: "HOENN", artwork: "/assets/kyogre.jpeg", color: "#2e6da4" },
  { id: "emerald", name: "Emerald", region: "HOENN", artwork: "/assets/rayquaza.jpeg", color: "#8fd14f" }
];

const getOffset = (index: number, active: number) => {
  let offset = index - active;
  if (offset > 2) offset -= games.length;
  if (offset < -2) offset += games.length;
  return offset;
};

export default function HomePage() {
  const { data } = useGames();
  const { theme, toggleTheme } = useThemeStore();
  const [active, setActive] = useState(2);
  const [collection, setCollection] = useState<GameId[]>([]);
  const [paused, setPaused] = useState(false);
  const gameData = useMemo(() => new Map((data?.data ?? []).map((game) => [game.id, game])), [data]);
  const step = useCallback((direction: number) => {
    setActive((current) => (current + direction + games.length) % games.length);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => step(1), 3000);
    return () => window.clearInterval(timer);
  }, [paused, step]);

  const toggleCollection = (id: GameId) => {
    setCollection((current) => current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]);
  };

  return (
    <main className="pixel-home">
      <div className="pixel-home-atmosphere" aria-hidden="true" />
      <div className="pixel-home-grid" aria-hidden="true" />

      <header className="pixel-home-navigation">
        <button className="pixel-home-brand" type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <img className="pixel-home-ball" src="/pokeball-home.png" alt="" />
          <span className="pixel-home-brand-moon" aria-hidden="true" />
          <span className="pixel-home-brand-cutout" aria-hidden="true" />
          <span className="pixel-home-brand-name">pokémon</span>
          <span className="pixel-home-brand-label">GAMES</span>
        </button>
        <nav className="pixel-home-links" aria-label="Main navigation">
          <Link className="pixel-home-link is-current" href="/games"><span className="pixel-home-dot" />Games</Link>
          <Link className="pixel-home-link" href="/pokedex">Discover</Link>
          <Link className="pixel-home-link" href="/credits">Latest news</Link>
        </nav>
        <div className="pixel-home-header-actions">
          <button className="pixel-home-theme" type="button" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} onClick={toggleTheme}>{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}</button>
          <Link href="/collection" className="pixel-home-collection" aria-label={`My collection, ${collection.length} games`}>
            <Layers2 size={16} aria-hidden="true" />
            <span className="pixel-home-collection-label">My collection</span>
            <span className="pixel-home-collection-count">{collection.length}</span>
          </Link>
        </div>
      </header>

      <section className="pixel-home-hero" aria-labelledby="pixel-home-title">
        <div className="pixel-home-eyebrow"><span className="pixel-home-dot" />SMALL POKÉMON. ENDLESS POSSIBILITIES.</div>
        <h1 id="pixel-home-title">Big adventures.<br />Pokémon magic.</h1>
        <p>Discover new worlds, find your partner, and write your own Pokémon story.</p>
        <Link className="pixel-home-explore" href="/games">Explore games <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </section>

      <section
        className="pixel-home-showcase"
        aria-label="Pokémon game showcase"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
          if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
        }}
      >
        <div className="pixel-home-stage">
          {games.map((entry, index) => {
            const offset = getOffset(index, active);
            const distance = Math.abs(offset);
            const isActive = offset === 0;
            const saved = collection.includes(entry.id);
            const apiGame = gameData.get(entry.id);
            return (
              <article
                key={entry.id}
                className={`pixel-game-card${isActive ? " is-active" : ""}`}
                style={{
                  "--offset": offset,
                  "--distance": distance,
                  "--rotation": `${offset * 8}deg`,
                  "--card-color": entry.color,
                  zIndex: 10 - distance
                } as CSSProperties}
                aria-hidden={!isActive}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActive(index)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setActive(index);
                  }
                }}
              >
                <img className="pixel-game-artwork" src={entry.artwork} alt={`${entry.name} Pokémon artwork`} />
                <div className="pixel-title-contrast" />
                <div className="pixel-game-title"><span>Pokémon</span><strong>{apiGame?.name.replace(/^Pokémon\s+/i, "") ?? entry.name}</strong></div>
                <Gamepad2 className="pixel-gamepad" aria-hidden="true" />
                <div className="pixel-game-details">
                  <span className="pixel-region-tag">{entry.region}&nbsp; / &nbsp;RPG</span>
                  <button
                    className={`pixel-card-action${saved ? " saved" : ""}`}
                    type="button"
                    aria-label={`${saved ? "Remove" : "Add"} ${entry.name} ${saved ? "from" : "to"} collection`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={(event) => { event.stopPropagation(); toggleCollection(entry.id); }}
                    onKeyDown={(event) => event.stopPropagation()}
                  ><ArrowUpRight size={15} aria-hidden="true" /></button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="pixel-home-controls">
          <div className="pixel-home-pagination" aria-label="Choose a game">
            <button type="button" aria-label="Previous game" onClick={() => step(-1)}><ArrowLeft size={15} /></button>
            {games.map((game, index) => <button key={game.id} type="button" className={`pixel-home-position${index === active ? " current" : ""}`} aria-label={`Show ${game.name}`} aria-current={index === active ? "true" : undefined} onClick={() => setActive(index)} />)}
            <button type="button" aria-label="Next game" onClick={() => step(1)}><ArrowRight size={15} /></button>
          </div>
          <div className="pixel-home-count" aria-live="polite"><strong>{String(active + 1).padStart(2, "0")}</strong><span>/ {String(games.length).padStart(2, "0")}</span></div>
        </div>
      </section>
    </main>
  );
}
