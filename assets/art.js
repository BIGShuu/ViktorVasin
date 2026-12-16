(function () {
  const ART = {
    "васин №5": "./assets/vasin.png"
    // дальше добавишь остальных:
    // "рамос": "./assets/ramos.png",
    // "месси": "./assets/messi.png",
    // "роналду": "./assets/ronaldo.png",
    // "лео": "./assets/leo.png",
    // "мишаня": "./assets/mishanya.png",
  };

  const css = `
.card.has-art{background:#0b1220}
.card .card-art{position:absolute;inset:0;z-index:0;border-radius:6px;overflow:hidden;pointer-events:none}
.card .card-art img{width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block}
.card .card-art::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,8,16,.05) 0%,rgba(4,8,16,.55) 55%,rgba(4,8,16,.92) 100%)}
.card .name,.card .mid-stats,.card .stats{position:relative;z-index:2;text-shadow:0 1px 3px #000}
#pl-hero{background-image:linear-gradient(rgba(10,26,10,.70),rgba(10,26,10,.88)),url("./assets/vasin.png");background-size:cover;background-position:center 20%}
`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  function paint(card) {
    if (card.dataset.artDone || card.classList.contains("opp-card")) return;
    const n = card.querySelector(".name");
    if (!n) return;
    const src = ART[n.textContent.trim().toLowerCase()];
    if (!src) return;
    const box = document.createElement("div");
    box.className = "card-art";
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    box.appendChild(img);
    card.insertBefore(box, card.firstChild);
    card.classList.add("has-art");
    card.dataset.artDone = "1";
  }

  function scan() {
    document.querySelectorAll(".card").forEach(paint);
  }

  const root = document.getElementById("game") || document.body;
  new MutationObserver(scan).observe(root, { childList: true, subtree: true });
  scan();
})();
