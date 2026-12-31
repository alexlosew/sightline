// Sightline — лендинг: параллакс, появление блоков и «выключение» захламлённого сайта при прокрутке.
(() => {
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrolly = document.querySelector(".scrolly");
  const par = [...document.querySelectorAll("[data-par]")];
  const STEPS = [0.1, 0.27, 0.44, 0.6]; // где щёлкает каждый из четырёх переключателей

  let ticking = false;
  function frame() {
    ticking = false;
    const y = scrollY;
    if (!still) root.style.setProperty("--sy", Math.min(y, 1600).toFixed(1));
    if (scrolly) {
      const r = scrolly.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      scrolly.style.setProperty("--p", p.toFixed(3));
      const step = STEPS.filter((s) => p >= s).length;
      for (let i = 1; i <= 4; i++) {
        scrolly.classList.toggle("s" + i, step >= i);
        scrolly.classList.toggle("st" + i, step === i); // подсветка только что щёлкнувшего
      }
    }
    if (!still) for (const el of par) {
      const r = el.getBoundingClientRect();
      const mid = r.top + r.height / 2 - innerHeight / 2;
      el.style.transform = `translate3d(0, ${(mid * Number(el.dataset.par)).toFixed(1)}px, 0)`;
    }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  frame();

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  // Карточки на главной: сначала обычный YouTube, потом расширение включается само. Дальше решает человек.
  if (!still) {
    const auto = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      auto.unobserve(e.target);
      setTimeout(() => { if (!e.target.dataset.touched) e.target.querySelector("input").checked = true; }, 1600);
    }), { threshold: 0.6 });
    document.querySelectorAll(".demo").forEach((d) => {
      const box = d.querySelector("input");
      box.checked = false;
      box.addEventListener("change", () => { d.dataset.touched = "1"; });
      auto.observe(d);
    });
  }
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
})();
