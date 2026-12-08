import { useEffect } from "react";

export default function App() {
  useEffect(() => {
    import("./game.js");
  }, []);

  return (
    <>
      <div id="game">
        <div id="opp-zone">
          <div className="hero-row">
            <div id="opp-hero" className="hero enemy" onClick={() => (window as any).onOppHero?.()}></div>
            <div id="opp-deck" className="deck"></div>
          </div>
          <div id="opp-hand" className="hand"></div>
          <div id="opp-field" className="field"></div>
        </div>
        <div id="mid">
          <div id="banner" hidden></div>
          <div id="log"></div>
        </div>
        <div id="pl-zone">
          <div id="pl-field" className="field"></div>
          <div id="pl-hand" className="hand"></div>
          <div className="hero-row">
            <div id="pl-hero" className="hero friendly"></div>
            <div id="pl-deck" className="deck"></div>
          </div>
        </div>
        <button id="btn-end" onClick={() => (window as any).onEndTurn?.()}>⏭ Завершить ход</button>
        <button id="btn-new" hidden onClick={() => (window as any).initGame?.()}>🔄 Новая игра</button>
      </div>
      <div id="confetti-box"></div>
    </>
  );
}
