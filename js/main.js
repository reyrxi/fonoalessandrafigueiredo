/* =========================================================
   CONFIGURAÇÃO — edite apenas este bloco
   ========================================================= */
const CONFIG = {
  whatsapp: "5521986673924",           // DDI + DDD + número, só dígitos
  phoneLabel: "(21) 98667-3924",
  instagram: "fonoalessandrafigueiredo",
  crfa: "1-9167",
  address: "Carioca Offices · Av. Vicente de Carvalho, 909 · Vila da Penha, Rio de Janeiro – RJ · 21210-000",
  reviews: "https://share.google/DA6h7NY64YZJDlz0e",
  maps: "https://maps.app.goo.gl/ajNGjw1WaLCaJvEa9", // ficha "Alessandra Figueiredo- Falaê" no Google Maps
  defaultMessage: "Olá, Alessandra! Gostaria de agendar uma avaliação.",
};

/* =========================================================
   UTILITÁRIOS
   ========================================================= */
const whatsappUrl = (message = CONFIG.defaultMessage) =>
  `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;

// O script carregou: só a partir daqui os cards podem começar escondidos
// para a entrada animada. Se este arquivo falhar, nada fica invisível.
document.documentElement.classList.add("js-ready");

/* =========================================================
   1. APLICA A CONFIGURAÇÃO NA PÁGINA
   ========================================================= */
function applyConfig() {
  document.querySelectorAll("[data-whatsapp]").forEach((link) => {
    link.href = whatsappUrl();
    link.target = "_blank";
    link.rel = "noopener";
  });

  document.querySelectorAll("[data-instagram]").forEach((link) => {
    link.href = `https://www.instagram.com/${CONFIG.instagram}/`;
  });

  document.querySelectorAll("[data-reviews]").forEach((link) => {
    link.href = CONFIG.reviews;
  });

  document.querySelectorAll("[data-maps]").forEach((link) => {
    link.href = CONFIG.maps;
  });

  document.querySelectorAll("[data-config]").forEach((el) => {
    const value = CONFIG[el.dataset.config];
    if (value) el.textContent = value;
  });

  document.getElementById("year").textContent = new Date().getFullYear();
}

/* =========================================================
   2. MENU MOBILE
   ========================================================= */
function initMobileMenu() {
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("nav");

  const desktop = window.matchMedia("(min-width: 900px)");
  // o que fica atrás do menu em tela cheia: sai do Tab e do leitor de tela enquanto ele está aberto
  const behind = document.querySelectorAll("main, footer, .whatsapp-cta");

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open); // trava a rolagem por trás do menu
    behind.forEach((el) => { el.inert = open; });
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  };

  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus(); // devolve o foco ao botão que abriu o menu
    }
  });
  desktop.addEventListener("change", () => setOpen(false)); // fecha ao girar/redimensionar
}

/* =========================================================
   2b. BARRA DE WHATSAPP (CELULAR)
   Esconde a barra fixa enquanto o hero ou o formulário estão
   na tela, para não duplicar o botão nem cobrir os campos.
   ========================================================= */
function initStickyCta() {
  const cta = document.querySelector(".whatsapp-cta");
  const targets = [document.getElementById("inicio"), document.getElementById("contato")];

  if (!cta || !("IntersectionObserver" in window)) return;

  const visible = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target);
      });
      cta.classList.toggle("is-hidden", visible.size > 0);
    },
    { threshold: 0.1 }
  );

  targets.forEach((el) => el && observer.observe(el));
}

/* =========================================================
   3. SOMBRA NO CABEÇALHO AO ROLAR
   ========================================================= */
function initHeaderScroll() {
  const header = document.getElementById("header");
  const update = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

/* =========================================================
   4. ANIMAÇÃO DE ENTRADA DOS ELEMENTOS
   ========================================================= */
function initReveal() {
  const items = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((el) => observer.observe(el));

  // atalho do topo (#tea, #voz…): o card de destino aparece na hora,
  // nunca como caixa transparente
  const showTarget = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = id && document.getElementById(id);
    if (target && target.classList.contains("reveal")) {
      target.classList.add("is-visible");
      observer.unobserve(target);
    }
  };
  window.addEventListener("hashchange", showTarget);
  showTarget();
}

/* =========================================================
   5. FORMULÁRIO → WHATSAPP
   ========================================================= */
function initContactForm() {
  const form = document.getElementById("contactForm");
  const error = document.getElementById("formError");
  const status = document.getElementById("formStatus");
  // form.elements evita conflito com a propriedade nativa form.name
  const fields = form.elements;

  const setNameError = (show) => {
    error.hidden = !show;
    fields.name.setAttribute("aria-invalid", String(show));
  };

  const preview = document.getElementById("msgPreview");

  // texto da mensagem: o mesmo para a prévia e para o envio
  const buildMessage = () => {
    const name = fields.name.value.trim();
    const message = fields.message.value.trim();
    return [
      name ? `Olá, Alessandra! Meu nome é ${name}.` : "Olá, Alessandra!",
      `Gostaria de agendar uma avaliação (${fields.patient.value.toLowerCase()}).`,
      message && `\n${message}`,
    ]
      .filter(Boolean)
      .join("\n");
  };

  const updatePreview = () => { if (preview) preview.textContent = buildMessage(); };
  form.addEventListener("input", updatePreview);
  form.addEventListener("reset", () => setTimeout(updatePreview)); // depois que os campos limpam
  updatePreview();

  // some com o erro assim que a pessoa começa a digitar
  fields.name.addEventListener("input", () => {
    if (fields.name.value.trim()) setNameError(false);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!fields.name.value.trim()) {
      setNameError(true);
      fields.name.focus(); // leitor de tela lê o erro via aria-describedby
      return;
    }
    setNameError(false);

    const text = buildMessage();

    // se o navegador bloquear a nova aba, abre na mesma
    // (sem a flag "noopener": com ela, window.open sempre retorna null)
    const tab = window.open(whatsappUrl(text), "_blank");
    if (tab) {
      tab.opener = null;
      status.textContent = "Pronto! Abrimos o WhatsApp com a sua mensagem. É só tocar em enviar.";
      form.reset(); // só limpa quando a conversa abriu de fato
    } else {
      // pop-up bloqueado: abre na mesma aba e mantém o que foi digitado (volta com "Voltar")
      window.location.href = whatsappUrl(text);
    }
  });
}

/* =========================================================
   6. MAPA SOB DEMANDA
   Troca o cartão pelo embed do Google só quando a pessoa toca,
   evitando baixar os scripts do mapa para quem só rola a página.
   ========================================================= */
function initMapFacade() {
  const frame = document.querySelector(".contact__mapframe[data-map-src]");
  const facade = frame && frame.querySelector(".map-facade");
  if (!facade) return;

  facade.querySelector(".map-facade__action").textContent = "Carregar mapa";

  facade.addEventListener("click", (e) => {
    e.preventDefault();
    const iframe = document.createElement("iframe");
    iframe.src = frame.dataset.mapSrc;
    iframe.title = frame.dataset.mapTitle;
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.allowFullscreen = true;
    facade.replaceWith(iframe);
    iframe.focus(); // mantém o foco do teclado no lugar do cartão
  });
}

/* =========================================================
   INICIALIZAÇÃO
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  applyConfig();
  initMobileMenu();
  initStickyCta();
  initHeaderScroll();
  initReveal();
  initContactForm();
  initMapFacade();
});
