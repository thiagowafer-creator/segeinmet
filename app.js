(() => {
  const NUMERO = "51994536942";
  const enlaceWa = (texto) => `https://wa.me/${NUMERO}?text=${encodeURIComponent(texto)}`;
  const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = enlaceWa(a.dataset.wa);
  });

  const anio = document.querySelector("[data-anio]");
  if (anio) anio.textContent = new Date().getFullYear();

  const cabecera = document.querySelector("[data-cabecera]");
  const waFlotante = document.querySelector(".wa-flotante");
  const botonMenu = document.querySelector(".menu-boton");
  const menu = document.getElementById("menu");
  const cerrarMenu = () => {
    menu.classList.remove("abierto");
    botonMenu.setAttribute("aria-expanded", "false");
  };
  botonMenu.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    botonMenu.setAttribute("aria-expanded", String(abierto));
  });
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) cerrarMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("abierto")) {
      cerrarMenu();
      botonMenu.focus();
    }
  });

  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Animación reactiva 3D en el logo oficial de SEGEINMET (cabecera y pie)
  document.querySelectorAll("[data-logo-reactivo]").forEach((logo) => {
    const emblema = logo.querySelector(".marca__emblema");
    if (!emblema || quieto) return;
    logo.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = emblema.getBoundingClientRect();
      const nx = limitar((e.clientX - (r.left + r.width / 2)) / (r.width * 0.6), -1, 1);
      const ny = limitar((e.clientY - (r.top + r.height / 2)) / (r.height * 0.6), -1, 1);
      logo.style.setProperty("--ly", `${(nx * 16).toFixed(1)}deg`);
      logo.style.setProperty("--lx", `${(-ny * 16).toFixed(1)}deg`);
    }, { passive: true });
    logo.addEventListener("pointerleave", () => {
      logo.style.setProperty("--ly", "0deg");
      logo.style.setProperty("--lx", "0deg");
    });
  });

  // 2. Carrusel dinámico de 5 escenas cinematográficas con botón de WhatsApp en cada una
  const vitrina = document.querySelector("[data-carrusel]");
  if (vitrina) {
    const laminas = [...vitrina.querySelectorAll(".lamina")];
    const puntos = [...vitrina.querySelectorAll(".punto")];
    const btnAnt = vitrina.querySelector("[data-anterior]");
    const btnSig = vitrina.querySelector("[data-siguiente]");
    const DURACION = 5500;

    let actual = 0;
    let pausadoHover = false;
    let acumulado = 0;
    let ultimoTs = performance.now();

    const irALamina = (nuevo) => {
      actual = (nuevo + laminas.length) % laminas.length;
      acumulado = 0;
      laminas.forEach((lam, i) => {
        const esActiva = i === actual;
        lam.classList.toggle("activa", esActiva);
        lam.setAttribute("aria-hidden", String(!esActiva));
      });
      puntos.forEach((pt, i) => {
        const esActivo = i === actual;
        pt.classList.toggle("activo", esActivo);
        pt.setAttribute("aria-selected", String(esActivo));
        pt.style.setProperty("--reloj", "0");
      });
    };

    const cicloVitrina = (ts) => {
      const dt = Math.min(100, ts - ultimoTs);
      ultimoTs = ts;
      if (!quieto && !pausadoHover && !document.hidden) {
        acumulado += dt;
        const progreso = limitar(acumulado / DURACION, 0, 1);
        puntos[actual]?.style.setProperty("--reloj", progreso.toFixed(3));
        if (acumulado >= DURACION) {
          irALamina(actual + 1);
        }
      }
      requestAnimationFrame(cicloVitrina);
    };
    requestAnimationFrame(cicloVitrina);

    btnAnt?.addEventListener("click", () => irALamina(actual - 1));
    btnSig?.addEventListener("click", () => irALamina(actual + 1));
    puntos.forEach((pt) => {
      pt.addEventListener("click", () => irALamina(Number(pt.dataset.ir) || 0));
    });

    vitrina.querySelectorAll(".boton-wa-hero, .vitrina__puntos, .vitrina__flechas").forEach((el) => {
      el.addEventListener("pointerenter", () => { pausadoHover = true; });
      el.addEventListener("pointerleave", () => { pausadoHover = false; });
    });

    vitrina.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") irALamina(actual - 1);
      if (e.key === "ArrowRight") irALamina(actual + 1);
    });

    // Parallax reactivo según la mitad izquierda/derecha donde esté el cursor + swipe táctil
    let xInicio = null;
    vitrina.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") xInicio = e.clientX;
    }, { passive: true });
    vitrina.addEventListener("pointerup", (e) => {
      if (xInicio === null) return;
      const delta = e.clientX - xInicio;
      xInicio = null;
      if (Math.abs(delta) > 45) irALamina(delta < 0 ? actual + 1 : actual - 1);
    }, { passive: true });

    if (!quieto) {
      vitrina.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const r = vitrina.getBoundingClientRect();
        const nx = limitar((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5);
        const ny = limitar((e.clientY - r.top) / r.height - 0.5, -0.5, 0.5);
        vitrina.style.setProperty("--pan-x", `${(-nx * 22).toFixed(1)}px`);
        vitrina.style.setProperty("--pan-y", `${(-ny * 14).toFixed(1)}px`);
      }, { passive: true });
    }
  }

  // 3. Sección de laboratorio: botón-máscara SEGEINMET reactivo a la cercanía del cursor
  const labSeccion = document.querySelector("[data-lab]");
  const labBoton = document.querySelector("[data-lab-boton]");

  if (labSeccion && labBoton && !quieto) {
    let escalaActual = 1, escalaVel = 0, escalaMeta = 1;
    let bxActual = 0, bxVel = 0, bxMeta = 0;
    let byActual = 0, byVel = 0, byMeta = 0;
    let ixActual = 0, iyActual = 0, ixMeta = 0, iyMeta = 0;
    let proxActual = 0, proxMeta = 0;
    let rafLab = 0;

    const pasoResorte = () => {
      rafLab = 0;
      const k = 0.14;
      const amort = 0.75;

      escalaVel = (escalaVel + (escalaMeta - escalaActual) * k) * amort;
      escalaActual += escalaVel;

      bxVel = (bxVel + (bxMeta - bxActual) * k) * amort;
      bxActual += bxVel;

      byVel = (byVel + (byMeta - byActual) * k) * amort;
      byActual += byVel;

      ixActual += (ixMeta - ixActual) * 0.12;
      iyActual += (iyMeta - iyActual) * 0.12;
      proxActual += (proxMeta - proxActual) * 0.14;

      labBoton.style.setProperty("--bscale", escalaActual.toFixed(4));
      labBoton.style.setProperty("--bx", `${bxActual.toFixed(2)}px`);
      labBoton.style.setProperty("--by", `${byActual.toFixed(2)}px`);
      labBoton.style.setProperty("--img-x", `${ixActual.toFixed(2)}px`);
      labBoton.style.setProperty("--img-y", `${iyActual.toFixed(2)}px`);
      labSeccion.style.setProperty("--prox", proxActual.toFixed(3));
      labBoton.classList.toggle("cerca", proxActual > 0.42);

      const moviendo =
        Math.abs(escalaMeta - escalaActual) > 0.0006 ||
        Math.abs(escalaVel) > 0.0006 ||
        Math.abs(bxMeta - bxActual) > 0.04 ||
        Math.abs(byMeta - byActual) > 0.04 ||
        Math.abs(proxMeta - proxActual) > 0.004;

      if (moviendo) rafLab = requestAnimationFrame(pasoResorte);
    };

    const despertarResorte = () => {
      if (!rafLab) rafLab = requestAnimationFrame(pasoResorte);
    };

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const sr = labSeccion.getBoundingClientRect();
      if (sr.bottom < -120 || sr.top > window.innerHeight + 120) return;

      const r = labBoton.getBoundingClientRect();
      const baseW = r.width / escalaActual;
      const baseH = r.height / escalaActual;
      const cx = r.left + r.width / 2 - bxActual;
      const cy = r.top + r.height / 2 - byActual;

      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dxBorde = Math.max(0, Math.abs(dx) - baseW / 2);
      const dyBorde = Math.max(0, Math.abs(dy) - baseH / 2);
      const distBorde = Math.hypot(dxBorde, dyBorde);

      const radioCampo = 400;
      const pCampo = limitar(1 - distBorde / radioCampo, 0, 1);
      const pCentro = limitar(1 - Math.hypot(dx / (baseW * 0.65), dy / (baseH * 1.4)), 0, 1);
      const t = limitar(pCampo * 0.78 + pCentro * 0.22, 0, 1);
      const suave = t * t * (3 - 2 * t);

      proxMeta = suave;
      escalaMeta = 1 + suave * 0.17;
      bxMeta = limitar(dx * 0.045, -16, 16) * suave;
      byMeta = limitar(dy * 0.07, -10, 10) * suave;
      ixMeta = limitar(-dx * 0.035, -24, 24);
      iyMeta = limitar(-dy * 0.05, -16, 16);
      despertarResorte();
    }, { passive: true });

    labSeccion.addEventListener("pointerleave", () => {
      proxMeta = 0;
      escalaMeta = 1;
      bxMeta = 0;
      byMeta = 0;
      ixMeta = 0;
      iyMeta = 0;
      despertarResorte();
    });

    labBoton.addEventListener("focus", () => {
      proxMeta = 0.85;
      escalaMeta = 1.08;
      despertarResorte();
    });
    labBoton.addEventListener("blur", () => {
      proxMeta = 0;
      escalaMeta = 1;
      despertarResorte();
    });
  }

  // 4. Motor de animación por mitad de página (superior vs inferior) y cruce del eje medio
  const proceso = document.querySelector("[data-proceso]");
  const pasos = proceso ? proceso.querySelectorAll(".proceso__linea li") : [];
  const titulosCruce = [...document.querySelectorAll("[data-cruce]")];
  const zonasMitad = [...document.querySelectorAll("[data-anim-zona]")];
  let rafScroll = 0;

  const actualizarScroll = () => {
    rafScroll = 0;
    const vh = window.innerHeight || 1;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

    if (cabecera) {
      cabecera.classList.toggle("fija", scrollY > 48);
    }
    if (waFlotante) {
      waFlotante.classList.toggle("visible", scrollY > 280);
    }

    // Detecta en qué mitad de la página estás navegando (superior 0-50% vs inferior 50-100%)
    const mitad = scrollY / maxScroll < 0.5 ? "superior" : "inferior";
    if (document.body.dataset.mitadPagina !== mitad) {
      document.body.dataset.mitadPagina = mitad;
    }

    // Cruce del eje medio de la pantalla para acentos caligráficos
    titulosCruce.forEach((el) => {
      const r = el.getBoundingClientRect();
      const p = limitar((vh * 0.85 - r.top) / (vh * 0.4), 0, 1);
      el.style.setProperty("--cruce", p.toFixed(3));
    });

    // Coreografía opuesta izquierda/derecha según visibilidad en pantalla
    zonasMitad.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      const vis = limitar((vh * 0.9 - r.top) / (vh * 0.45), 0, 1);
      sec.style.setProperty("--zona-vis", vis.toFixed(3));
    });

    if (proceso) {
      const r = proceso.getBoundingClientRect();
      const avance = limitar((vh * 0.72 - r.top) / Math.max(1, r.height * 0.85), 0.12, 1);
      proceso.style.setProperty("--progreso", avance.toFixed(3));
      const activos = Math.max(1, Math.ceil(avance * pasos.length));
      pasos.forEach((li, idx) => li.classList.toggle("encendido", idx < activos));
    }

    if (labSeccion && !quieto) {
      const r = labSeccion.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const norm = (vh * 0.5 - (r.top + r.height * 0.5)) / (vh + r.height);
        labSeccion.style.setProperty("--lab-y", `${(norm * 56).toFixed(1)}px`);
      }
    }
  };

  const pedirScroll = () => {
    if (!rafScroll) rafScroll = requestAnimationFrame(actualizarScroll);
  };
  window.addEventListener("scroll", pedirScroll, { passive: true });
  window.addEventListener("resize", pedirScroll, { passive: true });
  actualizarScroll();

  // 6. Cotizador directo a WhatsApp + selección rápida de región
  const form = document.getElementById("formulario");
  const vista = document.getElementById("mensaje");
  const campoCiudad = form.elements.namedItem("ciudad");
  const campoModalidad = form.elements.namedItem("modalidad");
  const campoCantidad = form.elements.namedItem("cantidad");
  const botonesDep = document.querySelectorAll("[data-dep]");

  const modalidades = {
    recojo: "con recojo en mi local",
    laboratorio: "entregándolo en su laboratorio",
    agencia: "enviándolo por agencia",
  };

  const armarMensaje = () => {
    const d = new FormData(form);
    const tipo = d.get("tipo");
    const n = Math.max(1, parseInt(d.get("cantidad"), 10) || 1);
    const equipos = n === 1 ? "1 termohigrómetro" : `${n} termohigrómetros`;
    const ciudad = String(d.get("ciudad") || "").trim();
    const nombre = String(d.get("nombre") || "").trim();
    const mod = modalidades[d.get("modalidad")] || "";

    let texto = "Hola SEGEINMET, ";
    if (nombre) texto += `les escribe ${nombre}. `;
    if (tipo === "consulta") {
      texto += `quisiera hacer una consulta sobre la calibración de ${equipos}`;
    } else {
      texto += `quiero cotizar la calibración de ${equipos} ${mod}`;
    }
    if (ciudad) texto += ` desde ${ciudad}`;
    texto += ".";
    return texto;
  };

  const actualizar = () => { vista.textContent = armarMensaje(); };
  form.addEventListener("input", (e) => {
    if (e.target.name === "tipo" && campoCantidad) {
      if (e.target.value === "lote" && Number(campoCantidad.value) < 3) campoCantidad.value = "3";
    }
    actualizar();
  });
  form.addEventListener("change", actualizar);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    window.open(enlaceWa(armarMensaje()), "_blank", "noopener");
  });

  botonesDep.forEach((btn) => {
    btn.addEventListener("click", () => {
      const dep = btn.dataset.dep;
      botonesDep.forEach((b) => b.classList.toggle("elegido", b === btn));
      if (campoCiudad) campoCiudad.value = dep;
      if (campoModalidad) {
        campoModalidad.value = (dep === "Lima" || dep === "Callao") ? "recojo" : "agencia";
      }
      actualizar();
      document.getElementById("cotizar")?.scrollIntoView({ behavior: quieto ? "auto" : "smooth" });
    });
  });

  actualizar();
})();
