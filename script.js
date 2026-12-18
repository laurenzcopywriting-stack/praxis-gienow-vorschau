// Praxis Gienow — Bildwechsel, Auftritte, Terminwahl. Ohne Skript bleibt alles lesbar.
(function () {
  "use strict";

  // Cal.com-Konto der Praxis (Gertie, 18.12.2026): cal.com/praxis-gienow.
  // Bisher gibt es nur die Standardtermine 15min und 30min. Ereignis leer = Profilseite mit allen Terminen.
  // Sobald die Termine angelegt sind, hier die Kurznamen eintragen (Vorschlag: erstanamnese, buschblueten, folgekonsultation, akut).
  var CAL_BASIS = "https://cal.com/praxis-gienow/";

  // Preise nach Einheiten (Peter, 03.12.2026): 1 Einheit = 150 €
  var ANLIEGEN = {
    vorgespraech: { mit: "Peter oder Gertie", umfang: "15 Min. Vorgespräch", preis: "kostenlos", ereignis: "15min", knopf: "Vorgespräch buchen" },
    anamnese: { mit: "Peter Gienow", umfang: "1 Einheit", preis: "150 €", ereignis: "", knopf: "Ersttermin bei Peter buchen" },
    blueten: { mit: "Gertie Gienow", umfang: "1 Einheit", preis: "150 €", ereignis: "", knopf: "Ersttermin bei Gertie buchen" },
    folge: { mit: "Peter oder Gertie", umfang: "½ Einheit", preis: "75 €", ereignis: "", knopf: "Folgekonsultation buchen" },
    akut: { mit: "Peter oder Gertie", umfang: "¼ Einheit", preis: "37,50 €", ereignis: "", knopf: "Akutbehandlung buchen" }
  };

  document.documentElement.classList.add("js");
  // Bearbeiten-Modus (?bearbeiten): keine Bewegung, keine Kopien, Texte direkt änderbar.
  var bearbeiten = /[?&]bearbeiten\b/.test(location.search);
  var ruhig = bearbeiten || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Das feste Bild folgt dem Abschnitt, der gerade in der Mitte steht.
  var bilder = document.querySelectorAll(".bild img");
  function zeige(name) {
    bilder.forEach(function (img) { img.classList.toggle("ist-aktiv", img.dataset.bild === name); });
  }
  if ("IntersectionObserver" in window && bilder.length) {
    var beob = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) { if (e.isIntersecting) zeige(e.target.dataset.zeige); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    document.querySelectorAll("[data-zeige]").forEach(function (s) { beob.observe(s); });
  }

  // 2. Auftritte: Teile jedes Abschnitts nacheinander, einmal.
  if (!ruhig && "IntersectionObserver" in window) {
    var gruppen = document.querySelectorAll(".held-innen, .problem-text, .loesung-kopf, .usp-raster, .saeulen-kopf, .saeule-text, .prozess-kasten, .personen, .fragen, .stimmen, .karte, .hinweis");
    gruppen.forEach(function (g) {
      var teile = g.matches(".fragen") ? g.querySelectorAll("h2, .fragen-text > details") : g.children;
      Array.prototype.forEach.call(teile, function (t, i) {
        if (t.classList.contains("nur-vorleser")) return;
        t.classList.add("kommt");
        t.style.setProperty("--verzug", Math.min(i, 8) * 75 + "ms");
      });
    });
    var auftritt = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("da"); auftritt.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    document.querySelectorAll(".kommt").forEach(function (t) { auftritt.observe(t); });
  }

  // 3. Stimmen-Laufband: Liste verdoppeln (Kopie für Vorleser ausgeblendet), Knopf hält an.
  var stimmen = document.querySelector(".stimmen");
  if (stimmen && !ruhig) {
    var spur = stimmen.querySelector(".stimmen-spur");
    var halt = stimmen.querySelector(".stimmen-halt");
    Array.prototype.slice.call(spur.children).forEach(function (li) {
      var kopie = li.cloneNode(true);
      kopie.setAttribute("aria-hidden", "true");
      spur.appendChild(kopie);
    });
    stimmen.classList.add("laeuft");
    halt.hidden = false;
    halt.addEventListener("click", function () {
      var an = stimmen.classList.toggle("ist-angehalten");
      halt.setAttribute("aria-pressed", an ? "true" : "false");
      halt.textContent = an ? "Weiterlaufen lassen" : "Anhalten";
    });
  }

  if (bearbeiten) {
    var lader = document.createElement("script");
    lader.src = "bearbeiten.js";
    document.body.appendChild(lader);
  }

  // 4. Terminwahl: Anliegen wählen, Gesprächspartner, Dauer und Kosten sehen.
  var karte = document.querySelector(".karte");
  if (!karte) return;
  var felder = {};
  karte.querySelectorAll("[data-feld]").forEach(function (el) { felder[el.dataset.feld] = el; });

  function waehle(wert) {
    var a = ANLIEGEN[wert];
    if (!a) return;
    felder.mit.textContent = a.mit;
    felder.umfang.textContent = a.umfang;
    felder.preis.textContent = a.preis;
    felder.link.textContent = a.knopf;
    felder.link.href = CAL_BASIS + a.ereignis;
  }
  karte.addEventListener("change", function (e) {
    if (e.target.name === "anliegen") waehle(e.target.value);
  });

  // Knöpfe in den Preisfeldern wählen das passende Anliegen vor.
  document.querySelectorAll("[data-wahl]").forEach(function (k) {
    k.addEventListener("click", function () {
      var feld = karte.querySelector('input[value="' + k.dataset.wahl + '"]');
      if (feld) { feld.checked = true; waehle(feld.value); }
    });
  });

  var start = karte.querySelector('input[name="anliegen"]:checked');
  if (start) waehle(start.value);
})();
