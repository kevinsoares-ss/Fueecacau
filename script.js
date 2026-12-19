const pageLoader = document.querySelector("[data-page-loader]");

if (pageLoader) {
  const loaderStartedAt = performance.now();
  const minimumLoaderTime = 800;
  let exitScheduled = false;

  pageLoader.hidden = false;
  document.body.classList.add("is-loading");

  const dismissPageLoader = () => {
    if (exitScheduled) return;
    exitScheduled = true;

    const remainingTime = Math.max(0, minimumLoaderTime - (performance.now() - loaderStartedAt));
    window.setTimeout(() => {
      pageLoader.classList.add("is-leaving");
      document.body.classList.remove("is-loading");

      const removePageLoader = () => pageLoader.remove();
      pageLoader.addEventListener("transitionend", removePageLoader, { once: true });
      window.setTimeout(removePageLoader, 650);
    }, remainingTime);
  };

  window.addEventListener("load", dismissPageLoader, { once: true });
  window.setTimeout(dismissPageLoader, 2100);
}

const scene = document.querySelector("[data-scene]");
const assemblyPieces = [...document.querySelectorAll("[data-assembly-piece]")];
const hero = document.querySelector(".hero");
const parallaxCakes = [...document.querySelectorAll("[data-parallax]")];
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const galleryFilters = [...document.querySelectorAll("[data-gallery-filter]")];
const galleryItems = [...document.querySelectorAll("[data-gallery-item]")];
const productDialog = document.querySelector(".product-dialog");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let sceneFrame = 0;
let pointerX = 0;
let pointerY = 0;

function updateHeroParallax() {
  if (!hero || reducedMotion.matches) return;

  const bounds = hero.getBoundingClientRect();
  const progress = Math.max(0, Math.min(1, -bounds.top / bounds.height));

  parallaxCakes.forEach((cake) => {
    const depth = Number(cake.dataset.parallax);
    cake.style.setProperty("--scroll-y", `${progress * 110 * depth}px`);
    cake.style.setProperty("--pointer-x", `${pointerX * 70 * depth}px`);
    cake.style.setProperty("--pointer-y", `${pointerY * 70 * depth}px`);
  });
}

function updateScene() {
  sceneFrame = 0;
  updateHeroParallax();
  if (!scene) return;

  const bounds = scene.getBoundingClientRect();
  const travel = scene.offsetHeight - window.innerHeight;
  const progress = Math.max(0, Math.min(1, -bounds.top / travel));
  const stage = Math.min(2, Math.floor(progress * 3));

  scene.dataset.stage = String(stage);
  const assemblyProgress = reducedMotion.matches ? 1 : progress;
  assemblyPieces.forEach((piece) => {
    const sequence = Number(piece.dataset.sequence || 0);

    if (!sequence) {
      piece.style.setProperty("--lift", "0px");
      return;
    }

    const windowStart = sequence === 1 ? 0 : sequence === 2 ? 0.24 : 0.48;
    const windowEnd = sequence === 1 ? 0.38 : sequence === 2 ? 0.62 : 0.86;
    const localProgress = Math.max(
      0,
      Math.min(1, (assemblyProgress - windowStart) / (windowEnd - windowStart)),
    );
    const startOffset = sequence === 1 ? 250 : sequence === 2 ? 250 : 250;
    piece.style.setProperty("--lift", `-${startOffset * (1 - localProgress)}px`);
  });
}

function requestSceneUpdate() {
  if (!sceneFrame) sceneFrame = window.requestAnimationFrame(updateScene);
}

if (scene) {
  window.addEventListener("scroll", requestSceneUpdate, { passive: true });
  window.addEventListener("resize", requestSceneUpdate);
  updateScene();
}

if (hero) {
  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || reducedMotion.matches) return;

    const bounds = hero.getBoundingClientRect();
    pointerX = (event.clientX - bounds.left) / bounds.width - 0.5;
    pointerY = (event.clientY - bounds.top) / bounds.height - 0.5;
    requestSceneUpdate();
  });

  hero.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
    requestSceneUpdate();
  });
}


if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
    siteNav.classList.toggle("is-open", !isOpen);
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir menu");
      siteNav.classList.remove("is-open");
    }
  });
}

if (galleryFilters.length && galleryItems.length) {
  const galleryCount = document.querySelector(".gallery-count");

  galleryFilters.forEach((filter) => {
    filter.addEventListener("click", () => {
      const selectedCategory = filter.dataset.galleryFilter;
      let visibleCount = 0;

      galleryFilters.forEach((button) => {
        const isSelected = button === filter;
        button.classList.toggle("is-active", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
      });

      galleryItems.forEach((item) => {
        const isVisible = selectedCategory === "all" || item.dataset.galleryItem === selectedCategory;
        item.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
      });

      if (galleryCount) {
        galleryCount.textContent = `${visibleCount} ${visibleCount === 1 ? "delícia" : "delícias"} para escolher`;
      }
    });
  });
}

if (productDialog instanceof HTMLDialogElement) {
  const productVisual = productDialog.querySelector(".product-dialog-visual");
  const dialogImage = productDialog.querySelector(".product-dialog-image");
  const dialogKind = productDialog.querySelector(".product-dialog-kind");
  const dialogTitle = productDialog.querySelector("#product-dialog-title");
  const dialogDescription = productDialog.querySelector(".product-dialog-description");
  const dialogHint = productDialog.querySelector(".product-dialog-hint");
  const dialogCount = productDialog.querySelector(".product-dialog-count");
  const previousImage = productDialog.querySelector(".product-dialog-previous");
  const nextImage = productDialog.querySelector(".product-dialog-next");
  const closeButton = productDialog.querySelector(".product-dialog-close");
  let activeProductImages = [];
  let currentProductImage = 0;

  function showProductImage(index) {
    if (!activeProductImages.length || !dialogImage) return;

    currentProductImage = (index + activeProductImages.length) % activeProductImages.length;
    dialogImage.src = activeProductImages[currentProductImage];
    dialogImage.alt = `${dialogTitle?.textContent || "Produto"}, foto ${currentProductImage + 1} de ${activeProductImages.length}`;
    if (dialogCount) dialogCount.textContent = `${currentProductImage + 1} / ${activeProductImages.length}`;
    if (productVisual) productVisual.dataset.single = String(activeProductImages.length < 2);
  }

  dialogImage?.addEventListener("click", () => {
    if (activeProductImages.length > 1) showProductImage(currentProductImage + 1);
  });

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      const image = item.querySelector("img");
      if (!image || !dialogImage || !dialogKind || !dialogTitle || !dialogDescription) return;

      activeProductImages = item.dataset.productImages?.split("|").filter(Boolean) || [image.src];
      dialogKind.textContent = item.dataset.productKind || "";
      dialogTitle.textContent = item.dataset.productTitle || "";
      dialogDescription.textContent = item.dataset.productDescription || "";
      if (dialogHint) dialogHint.hidden = activeProductImages.length < 2;
      showProductImage(0);
      productDialog.showModal();
    });
  });

  previousImage?.addEventListener("click", () => showProductImage(currentProductImage - 1));
  nextImage?.addEventListener("click", () => showProductImage(currentProductImage + 1));
  productDialog.addEventListener("keydown", (event) => {
    if (activeProductImages.length < 2) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showProductImage(currentProductImage - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showProductImage(currentProductImage + 1);
    }
  });

  if (productVisual) {
    let swipeStartX = null;

    productVisual.addEventListener("pointerdown", (event) => {
      swipeStartX = event.clientX;
    });
    productVisual.addEventListener("pointerup", (event) => {
      if (swipeStartX === null) return;
      const distance = event.clientX - swipeStartX;
      swipeStartX = null;
      if (Math.abs(distance) < 45 || activeProductImages.length < 2) return;
      showProductImage(currentProductImage + (distance < 0 ? 1 : -1));
    });
    productVisual.addEventListener("pointercancel", () => {
      swipeStartX = null;
    });
  }

  closeButton?.addEventListener("click", () => productDialog.close());
  productDialog.addEventListener("click", (event) => {
    if (event.target === productDialog) productDialog.close();
  });
  productDialog.querySelector(".product-dialog-copy a")?.addEventListener("click", () => {
    productDialog.close();
  });
}

reducedMotion.addEventListener?.("change", requestSceneUpdate);
