const state = {
  products: [],
  categories: [],
  token: sessionStorage.getItem("market-token"),
  business: JSON.parse(sessionStorage.getItem("market-business") || "null"),
  isAdmin: sessionStorage.getItem("market-admin") === "true",
  adminVisible: false,
  category: "",
  sort: "",
  community: "",
  page: 1,
  pageSize: 12
};

const elements = {
  brandLogo: document.querySelector(".brand-logo"),
  grid: document.querySelector("#product-grid"),
  adminGrid: document.querySelector("#admin-grid"),
  reviewGrid: document.querySelector("#review-grid"),
  search: document.querySelector("#search"),
  clearSearch: document.querySelector("#clear-search"),
  categoryChips: document.querySelector("#category-chips"),
  sort: document.querySelector("#sort"),
  communityFilter: document.querySelector("#community-filter"),
  pagination: document.querySelector("#pagination"),
  catalogTitle: document.querySelector("#catalog-title"),
  resultCount: document.querySelector("#result-count"),
  catalogMessage: document.querySelector("#catalog-message"),
  adminMessage: document.querySelector("#admin-message"),
  reviewMessage: document.querySelector("#review-message"),
  loginOpen: document.querySelector("#login-open"),
  adminOpen: document.querySelector("#admin-open"),
  logout: document.querySelector("#logout"),
  businessName: document.querySelector("#business-name"),
  authMessage: document.querySelector("#auth-message"),
  loginForm: document.querySelector("#login-form"),
  registerForm: document.querySelector("#register-form"),
  authSwitch: document.querySelector("#auth-switch"),
  authSwitchPrompt: document.querySelector("#auth-switch-prompt"),
  productForm: document.querySelector("#product-form"),
  productFormMessage: document.querySelector("#product-form-message"),
  productImageFile: document.querySelector("#product-image-file"),
  productImagePreviewWrap: document.querySelector("#product-image-preview-wrap"),
  productImagePreview: document.querySelector("#product-image-preview"),
  productImageCurrentLabel: document.querySelector("#product-image-current-label"),
  productCategory: document.querySelector("#product-category"),
  categoryProductHelp: document.querySelector("#no-categories-help"),
  businessLogo: document.querySelector("#business-logo"),
  businessLogoFile: document.querySelector("#business-logo-file"),
  registerLogo: document.querySelector("#register-logo"),
  detailLocation: document.querySelector("#detail-location"),
  businessMap: document.querySelector("#business-map"),
  mapUnavailable: document.querySelector("#map-unavailable"),
  mapsDirections: document.querySelector("#maps-directions"),
  businessContactForm: document.querySelector("#business-contact-form"),
  businessContactMessage: document.querySelector("#business-contact-message"),
  businessAddress: document.querySelector("#business-address"),
  businessCommunity: document.querySelector("#business-community"),
  businessMapUrl: document.querySelector("#business-map-url"),
  businessPhone: document.querySelector("#business-phone"),
  businessWhatsapp: document.querySelector("#business-whatsapp"),
  registerPhone: document.querySelector("#register-phone"),
  registerWhatsapp: document.querySelector("#register-whatsapp"),
  registerCommunity: document.querySelector("#register-community"),
  registerMapUrl: document.querySelector("#register-map-url"),
  hero: document.querySelector(".hero"),
  catalogSection: document.querySelector("#catalog-section"),
  detailSection: document.querySelector("#product-detail-section"),
  detailContent: document.querySelector("#product-detail"),
  detailMessage: document.querySelector("#detail-message"),
  detailBack: document.querySelector("#detail-back"),
  adminSection: document.querySelector("#admin-section"),
  reviewSection: document.querySelector("#review-section"),
  adminTitle: document.querySelector("#admin-title"),
  viewIndicator: document.querySelector("#view-indicator"),
  navSearch: document.querySelector(".nav-search")
};

elements.brandLogo.addEventListener("error", () => {
  elements.brandLogo.src = "/images/evorez-logo.svg";
}, { once: true });

function showMessage(element, message, type = "info") {
  element.textContent = message;
  element.className = `alert alert-${type}`;
}

function communityLabel(community) {
  return {
    GUAMUCHIL: "Guamúchil",
    ANGOSTURA: "Angostura",
    MOCORITO: "Mocorito"
  }[community] || "";
}

function hideMessage(element) {
  element.textContent = "";
  element.className = "alert d-none";
}

async function api(url, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (state.token) headers.set("Authorization", `Bearer ${state.token}`);

  const response = await fetch(url, { ...options, headers });
  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof body === "object"
      ? body.message || body.error || "No se pudo completar la solicitud."
      : body || "No se pudo completar la solicitud.";
    throw new Error(message);
  }
  return body;
}

function safeImageUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value, window.location.origin);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function optimizedImageUrl(value, kind = "product") {
  const safeUrl = safeImageUrl(value);
  if (!safeUrl) return null;

  const url = new URL(safeUrl);
  if (url.hostname !== "res.cloudinary.com") return safeUrl;

  const marker = "/image/upload/";
  const index = url.pathname.indexOf(marker);
  if (index < 0) return safeUrl;

  const insertionIndex = index + marker.length;
  const tail = url.pathname.slice(insertionIndex);
  if (tail.startsWith("f_auto,q_auto:good,")) return safeUrl;

  const transformation = kind === "logo"
    ? "f_auto,q_auto:good,w_512,h_512,c_fill,g_auto"
    : "f_auto,q_auto:good,w_1200,h_1200,c_limit";
  url.pathname = `${url.pathname.slice(0, insertionIndex)}${transformation}/${tail}`;
  return url.href;
}

function validateImageFile(file) {
  if (!file) return "Selecciona una imagen.";
  if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
    return "Formato no admitido. Usa JPG, PNG, WEBP o GIF.";
  }
  if (file.size > 5 * 1024 * 1024) {
    return "La imagen debe pesar 5 MB o menos.";
  }
  return null;
}

function validMapsEmbedUrl(value) {
  try {
    const rawValue = value?.trim() || "";
    let embedUrl = rawValue;
    if (/<iframe[\s>]/i.test(rawValue)) {
      const parsedDocument = new DOMParser().parseFromString(rawValue, "text/html");
      embedUrl = parsedDocument.querySelector("iframe")?.getAttribute("src") || "";
    }

    const url = new URL(embedUrl);
    const isGoogleEmbed =
      url.protocol === "https:"
      && (
        (url.hostname === "www.google.com" && url.pathname === "/maps/embed")
        || (
          url.hostname === "maps.google.com"
          && url.pathname === "/maps"
          && url.searchParams.get("output") === "embed"
        )
      );
    return isGoogleEmbed ? url.href : null;
  } catch {
    return null;
  }
}

function mapsDirectionsUrl(business) {
  const embedUrl = validMapsEmbedUrl(business?.mapaEmbedUrl);
  let destination = "";

  if (embedUrl) {
    const coordinates = embedUrl.match(/!2d(-?\d+(?:\.\d+)?)!3d(-?\d+(?:\.\d+)?)/);
    if (coordinates) {
      destination = `${coordinates[2]},${coordinates[1]}`;
    } else {
      const place = embedUrl.match(/!2s([^!]+)/);
      if (place) {
        try {
          destination = decodeURIComponent(place[1].replace(/\+/g, " "));
        } catch {
          destination = place[1];
        }
      }
    }
  }

  destination ||= business?.direccionNegocio?.trim() || "";
  if (!destination) return null;

  const query = new URLSearchParams({
    api: "1",
    destination
  });
  return `https://www.google.com/maps/dir/?${query.toString()}`;
}

function normalizedPhone(value) {
  const phone = value?.trim().replace(/[^\d+]/g, "") || "";
  return /^\+?\d{6,15}$/.test(phone) ? phone : null;
}

function whatsappDigits(value) {
  const digits = value?.replace(/\D/g, "") || "";
  return /^\d{6,15}$/.test(digits) ? digits : null;
}

function makeProductImage(product, className) {
  const wrapper = document.createElement("div");
  wrapper.className = className;
  const url = optimizedImageUrl(product.portadaProducto);
  if (!url) {
    const placeholder = document.createElement("div");
    placeholder.className = "product-placeholder";
    placeholder.textContent = "✳";
    wrapper.append(placeholder);
    return wrapper;
  }

  const image = document.createElement("img");
  image.className = ["product-image-wrap", "detail-image-wrap"].includes(className)
    ? "product-image"
    : "admin-thumb";
  image.src = url;
  image.alt = product.nombreProducto || "Producto";
  image.loading = "lazy";
  image.decoding = "async";
  image.addEventListener("error", () => {
    const placeholder = document.createElement("div");
    placeholder.className = "product-placeholder";
    placeholder.textContent = "✳";
    wrapper.replaceChildren(placeholder);
  }, { once: true });
  wrapper.append(image);
  return wrapper;
}

function formatPrice(price) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN"
  }).format(Number(price) || 0);
}

function emptyState(text) {
  const column = document.createElement("div");
  column.className = "col-12";
  const box = document.createElement("div");
  box.className = "empty-state";
  box.textContent = text;
  column.append(box);
  return column;
}

function makeProductCard(product) {
  const column = document.createElement("div");
  column.className = "col-6 col-md-4 col-xl-3";
  const card = document.createElement("article");
  card.className = "product-card";
  card.append(makeProductImage(product, "product-image-wrap"));

  const content = document.createElement("div");
  content.className = "product-content";
  const category = document.createElement("span");
  category.className = "product-category";
  category.textContent = product.categoria?.nombreCategoria || "";
  const name = document.createElement("h3");
  name.className = "product-name";
  const link = document.createElement("a");
  link.className = "product-link stretched-link";
  link.href = `#producto-${encodeURIComponent(product.idProducto)}`;
  link.textContent = product.nombreProducto || "Sin nombre";
  link.addEventListener("click", (event) => {
    event.preventDefault();
    openProductDetails(product);
  });
  name.append(link);
  const price = document.createElement("span");
  price.className = "product-price";
  price.textContent = formatPrice(product.precioProducto);
  const business = document.createElement("span");
  business.className = "product-business";
  business.textContent = product.negocio?.nombreNegocio || "";
  business.title = business.textContent;
  content.append(category, name, price, business);
  card.append(content);
  column.append(card);
  return column;
}

function setCurrentView(view) {
  state.currentView = view;
  const isCatalog = view === "catalog";
  const isDetails = view === "details";
  const isAdmin = view === "admin";
  const isReview = view === "review";

  elements.hero.classList.toggle("d-none", !isCatalog);
  elements.catalogSection.classList.toggle("d-none", !isCatalog);
  elements.detailSection.classList.toggle("d-none", !isDetails);
  elements.adminSection.classList.toggle("d-none", !isAdmin || state.isAdmin);
  elements.reviewSection.classList.toggle("d-none", !isReview);
  elements.navSearch.classList.toggle("d-none", !isCatalog);
  elements.viewIndicator.textContent = isAdmin
    ? "Panel de negocio"
    : isReview
      ? "Revisión de negocios"
      : isDetails
        ? "Detalle del producto"
        : "Tienda";

  const signedIn = Boolean(state.token && (state.business || state.isAdmin));
  elements.adminOpen.textContent = isAdmin || isReview
    ? "← Volver a tienda"
    : state.isAdmin
      ? "Revisar negocios"
      : "Mi panel";
  elements.adminOpen.classList.toggle("nav-admin-active", isAdmin || isReview);
  elements.adminOpen.setAttribute("aria-current", isAdmin || isReview ? "page" : "false");
  elements.adminOpen.classList.toggle("d-none", !signedIn);
}

function openProductDetails(product, addHistoryEntry = true) {
  if (addHistoryEntry) {
    history.pushState(
      { view: "details", productId: product.idProducto },
      "",
      `#producto-${encodeURIComponent(product.idProducto)}`
    );
  }
  hideMessage(elements.detailMessage);
  elements.detailContent.replaceChildren();

  const imagePanel = document.createElement("div");
  imagePanel.className = "detail-image-panel";
  imagePanel.append(makeProductImage(product, "detail-image-wrap"));

  const infoPanel = document.createElement("div");
  infoPanel.className = "detail-info";
  const category = document.createElement("span");
  category.className = "detail-category";
  category.textContent = product.categoria?.nombreCategoria || "Producto";
  const title = document.createElement("h1");
  title.className = "detail-title";
  title.textContent = product.nombreProducto || "Producto";
  const price = document.createElement("p");
  price.className = "detail-price";
  price.textContent = formatPrice(product.precioProducto);

  const descriptionHeading = document.createElement("h2");
  descriptionHeading.className = "detail-subheading";
  descriptionHeading.textContent = "Descripción";
  const description = document.createElement("p");
  description.className = "detail-description";
  description.textContent = product.descripcionProducto || "El negocio no agregó una descripción.";

  const business = product.negocio;
  const sellerCard = document.createElement("section");
  sellerCard.className = "seller-card";
  const sellerHeader = document.createElement("h2");
  sellerHeader.className = "detail-subheading";
  sellerHeader.textContent = "Vendido por";
  const sellerIdentity = document.createElement("div");
  sellerIdentity.className = "seller-identity";
  const logoUrl = optimizedImageUrl(business?.fotoNegocio, "logo");
  if (logoUrl) {
    const logo = document.createElement("img");
    logo.className = "seller-logo";
    logo.src = logoUrl;
    logo.alt = `Logo de ${business.nombreNegocio}`;
    logo.loading = "lazy";
    logo.decoding = "async";
    sellerIdentity.append(logo);
  }
  const sellerName = document.createElement("strong");
  sellerName.className = "seller-name";
  sellerName.textContent = business?.nombreNegocio || "Negocio";
  sellerIdentity.append(sellerName);
  sellerCard.append(sellerHeader, sellerIdentity);

  const community = communityLabel(business?.comunidad);
  if (community) {
    const communityDetail = document.createElement("p");
    communityDetail.className = "seller-detail";
    communityDetail.textContent = `Comunidad: ${community}`;
    sellerCard.append(communityDetail);
  }

  if (business?.direccionNegocio) {
    const address = document.createElement("p");
    address.className = "seller-detail";
    address.textContent = `Dirección: ${business.direccionNegocio}`;
    sellerCard.append(address);
  }
  if (business?.telefonoNegocio) {
    const phone = document.createElement("p");
    phone.className = "seller-detail";
    phone.textContent = `Teléfono: ${business.telefonoNegocio}`;
    sellerCard.append(phone);
  }

  const contactActions = document.createElement("div");
  contactActions.className = "seller-actions";
  const callPhone = normalizedPhone(business?.telefonoNegocio);
  if (callPhone) {
    const callLink = document.createElement("a");
    callLink.className = "btn btn-outline-dark";
    callLink.href = `tel:${callPhone}`;
    callLink.textContent = "Llamar";
    contactActions.append(callLink);
  }
  const whatsapp = whatsappDigits(business?.telefonoWhatsapp);
  if (whatsapp) {
    const whatsappLink = document.createElement("a");
    whatsappLink.className = "btn btn-whatsapp";
    const message = `Hola, me interesa el producto "${product.nombreProducto || "publicado en EvorEZ"}". ¿Me podrías dar más información?`;
    whatsappLink.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
    whatsappLink.target = "_blank";
    whatsappLink.rel = "noopener noreferrer";
    whatsappLink.textContent = "WhatsApp";
    contactActions.append(whatsappLink);
  }
  if (contactActions.childElementCount > 0) sellerCard.append(contactActions);

  infoPanel.append(category, title, price, descriptionHeading, description, sellerCard);
  elements.detailContent.append(imagePanel, infoPanel);
  const directionsUrl = mapsDirectionsUrl(business);
  if (directionsUrl) {
    elements.mapsDirections.href = directionsUrl;
    elements.mapsDirections.classList.remove("d-none");
  } else {
    elements.mapsDirections.removeAttribute("href");
    elements.mapsDirections.classList.add("d-none");
  }
  const embeddedMap = validMapsEmbedUrl(business?.mapaEmbedUrl);
  const fallbackAddress = business?.direccionNegocio?.trim();
  if (embeddedMap) {
    elements.businessMap.src = embeddedMap;
    elements.businessMap.classList.remove("d-none");
    elements.mapUnavailable.classList.add("d-none");
  } else if (fallbackAddress) {
    elements.businessMap.src = `https://www.google.com/maps?q=${encodeURIComponent(fallbackAddress)}&output=embed`;
    elements.businessMap.classList.remove("d-none");
    elements.mapUnavailable.classList.add("d-none");
  } else {
    elements.businessMap.removeAttribute("src");
    elements.businessMap.classList.add("d-none");
    elements.mapUnavailable.classList.remove("d-none");
  }
  elements.detailLocation.classList.remove("d-none");
  setCurrentView("details");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function pageRange(current, total) {
  const pages = [...new Set([1, total, current - 1, current, current + 1])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  const result = [];
  pages.forEach((page, index) => {
    if (index && page - pages[index - 1] > 1) result.push("…");
    result.push(page);
  });
  return result;
}

function renderPagination(totalPages) {
  elements.pagination.replaceChildren();
  if (totalPages <= 1) return;

  const addItem = (label, { page = null, active = false, disabled = false, aria = "" } = {}) => {
    const item = document.createElement("li");
    item.className = `page-item${active ? " active" : ""}${disabled ? " disabled" : ""}`;
    const control = document.createElement(page === null ? "span" : "button");
    control.className = "page-link";
    control.textContent = label;
    if (aria) control.setAttribute("aria-label", aria);
    if (active) control.setAttribute("aria-current", "page");
    if (page !== null) {
      control.type = "button";
      control.disabled = disabled;
      control.addEventListener("click", () => {
        state.page = page;
        renderCatalog();
        elements.catalogSection.scrollIntoView({ behavior: "smooth" });
      });
    }
    item.append(control);
    elements.pagination.append(item);
  };

  addItem("‹", { page: state.page - 1, disabled: state.page === 1, aria: "Página anterior" });
  pageRange(state.page, totalPages).forEach((page) => {
    if (page === "…") addItem("…", { disabled: true });
    else addItem(String(page), { page, active: page === state.page, aria: `Página ${page}` });
  });
  addItem("›", { page: state.page + 1, disabled: state.page === totalPages, aria: "Página siguiente" });
}

function renderCategoryChips() {
  const makeChip = (id, label) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = `chip${state.category === id ? " is-active" : ""}`;
    chip.textContent = label;
    chip.setAttribute("aria-pressed", String(state.category === id));
    chip.addEventListener("click", () => {
      state.category = id;
      state.page = 1;
      renderCategoryChips();
      renderCatalog();
    });
    return chip;
  };
  elements.categoryChips.replaceChildren(
    makeChip("", "Todas"),
    ...state.categories.map((category) => makeChip(String(category.idCategoria), category.nombreCategoria))
  );
}

function renderCatalog() {
  const query = elements.search.value.trim().toLocaleLowerCase();
  const filtered = state.products.filter((product) => {
    const text = `${product.nombreProducto || ""} ${product.descripcionProducto || ""} ${product.negocio?.nombreNegocio || ""}`.toLocaleLowerCase();
    const matchesText = !query || text.includes(query);
    const matchesCategory = !state.category || String(product.categoria?.idCategoria) === state.category;
    const matchesCommunity = !state.community || product.negocio?.comunidad === state.community;
    return matchesText && matchesCategory && matchesCommunity;
  });

  const sorters = {
    "price-asc": (a, b) => Number(a.precioProducto) - Number(b.precioProducto),
    "price-desc": (a, b) => Number(b.precioProducto) - Number(a.precioProducto),
    name: (a, b) => (a.nombreProducto || "").localeCompare(b.nombreProducto || "", "es")
  };
  filtered.sort(sorters[state.sort] || ((a, b) => Number(b.idProducto) - Number(a.idProducto)));

  const totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
  state.page = Math.min(state.page, totalPages);
  const start = (state.page - 1) * state.pageSize;
  elements.grid.replaceChildren(...filtered.slice(start, start + state.pageSize).map(makeProductCard));
  renderPagination(totalPages);

  elements.catalogTitle.textContent = state.categories.find(
    (category) => String(category.idCategoria) === state.category
  )?.nombreCategoria || "Todos los productos";
  elements.resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "producto" : "productos"}`;
  if (state.products.length === 0) {
    showMessage(elements.catalogMessage, "Aún no hay productos publicados.", "light");
  } else if (filtered.length === 0) {
    showMessage(elements.catalogMessage, "No encontramos resultados. Prueba con otra búsqueda o categoría.", "light");
  } else {
    hideMessage(elements.catalogMessage);
  }
}

function updateClearSearchButton() {
  elements.clearSearch.classList.toggle("d-none", elements.search.value.length === 0);
}

function populateCategorySelect(select, includeAllOption) {
  const firstOption = includeAllOption
    ? new Option("Todas las categorías", "")
    : new Option("Selecciona una categoría", "");
  select.replaceChildren(firstOption);
  state.categories.forEach((category) => {
    select.add(new Option(category.nombreCategoria, category.idCategoria));
  });
}

async function loadCatalog() {
  try {
    const [products, categories] = await Promise.all([
      api("/api/productos"),
      api("/api/categorias")
    ]);
    state.products = Array.isArray(products) ? products : products?.content || [];
    state.categories = Array.isArray(categories) ? categories : categories?.content || [];
    renderCategoryChips();
    populateCategorySelect(elements.productCategory, false);
    elements.categoryProductHelp.classList.toggle("d-none", categories.length > 0);
    elements.productCategory.disabled = categories.length === 0;
    renderCatalog();
  } catch (error) {
    showMessage(elements.catalogMessage, `No se pudo cargar el catálogo: ${error.message}`, "danger");
  }
}

function updateAuthControls() {
  const loggedIn = Boolean(state.token && (state.business || state.isAdmin));
  elements.loginOpen.classList.toggle("d-none", loggedIn);
  elements.adminOpen.classList.toggle("d-none", !loggedIn);
  elements.logout.classList.toggle("d-none", !loggedIn);
  document.querySelector("#footer-business").classList.toggle("d-none", loggedIn);
  elements.businessName.textContent = state.business?.nombreNegocio || "";
  setCurrentView(state.currentView || "catalog");
  if (state.business) {
    const logoUrl = optimizedImageUrl(state.business.fotoNegocio, "logo");
    if (logoUrl) {
      elements.businessLogo.src = logoUrl;
    } else {
      elements.businessLogo.removeAttribute("src");
    }
    elements.businessAddress.value = state.business.direccionNegocio || "";
    elements.businessCommunity.value = state.business.comunidad || "";
    elements.businessMapUrl.value = state.business.mapaEmbedUrl || "";
    elements.businessPhone.value = state.business.telefonoNegocio || "";
    elements.businessWhatsapp.value = state.business.telefonoWhatsapp || "";
  }
  if (!loggedIn) {
    elements.adminOpen.classList.add("d-none");
    elements.businessName.textContent = "";
  }
}

async function uploadBusinessLogo(file) {
  const formData = new FormData();
  formData.append("image", file);
  const result = await api("/api/negocios/logo", {
    method: "POST",
    body: formData
  });
  state.business = { ...state.business, fotoNegocio: result.secureUrl };
  sessionStorage.setItem("market-business", JSON.stringify(state.business));
  updateAuthControls();
}

async function login(nombreNegocio, passwordNegocio) {
  const result = await api("/api/negocios/login", {
    method: "POST",
    body: JSON.stringify({ nombreNegocio, passwordNegocio })
  });
  state.token = result.token;
  state.business = result.negocio;
  state.isAdmin = result.rol === "ADMIN";
  sessionStorage.setItem("market-token", result.token);
  sessionStorage.setItem("market-business", JSON.stringify(result.negocio));
  sessionStorage.setItem("market-admin", String(state.isAdmin));
  updateAuthControls();
  bootstrap.Modal.getOrCreateInstance(document.querySelector("#login-modal")).hide();
  if (state.isAdmin) await openReviewPanel();
  else await openAdminPanel();
}

async function loadAdminProducts() {
  if (!state.business) return;
  try {
    const products = await api(`/api/productos/negocio/${encodeURIComponent(state.business.idNegocio)}`);
    renderAdminProducts(products);
  } catch (error) {
    showMessage(elements.adminMessage, error.message, "danger");
  }
}

function renderAdminProducts(products) {
  elements.adminGrid.replaceChildren();
  document.querySelector("#admin-count").textContent = products.length;
  if (products.length === 0) {
    elements.adminGrid.append(emptyState("Todavía no has agregado productos. Usa “Agregar producto” para publicar el primero."));
    return;
  }

  products.forEach((product) => {
    const column = document.createElement("div");
    column.className = "col-12 col-lg-6";
    const item = document.createElement("article");
    item.className = "admin-product";
    item.append(makeProductImage(product, "admin-image-wrap"));

    const details = document.createElement("div");
    details.className = "admin-product-details";
    const title = document.createElement("h3");
    title.className = "mb-1";
    title.textContent = product.nombreProducto;
    const info = document.createElement("div");
    info.className = "text-muted small";
    info.textContent = `${formatPrice(product.precioProducto)} · ${product.categoria?.nombreCategoria || "Sin categoría"}`;
    details.append(title, info);

    const actions = document.createElement("div");
    actions.className = "d-flex flex-column flex-sm-row gap-2";
    const edit = document.createElement("button");
    edit.className = "btn btn-sm btn-outline-dark";
    edit.type = "button";
    edit.textContent = "Editar";
    edit.addEventListener("click", () => openProductForm(product));
    const remove = document.createElement("button");
    remove.className = "btn btn-sm btn-outline-danger";
    remove.type = "button";
    remove.textContent = "Eliminar";
    remove.addEventListener("click", () => deleteProduct(product));
    actions.append(edit, remove);
    item.append(details, actions);
    column.append(item);
    elements.adminGrid.append(column);
  });
}

async function openAdminPanel() {
  if (!state.token || (!state.isAdmin && !state.business)) return;
  if (state.isAdmin) {
    await openReviewPanel();
    return;
  }
  state.adminVisible = true;
  elements.adminTitle.textContent = state.business.nombreNegocio || "Mi negocio";
  setCurrentView("admin");
  hideMessage(elements.adminMessage);
  await loadAdminProducts();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function openReviewPanel() {
  if (!state.token || !state.isAdmin) return;
  setCurrentView("review");
  hideMessage(elements.reviewMessage);
  await loadBusinessReviews();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function loadBusinessReviews() {
  try {
    const businesses = await api("/api/admin/negocios");
    elements.reviewGrid.replaceChildren();
    document.querySelector("#review-count").textContent = businesses.length;
    if (businesses.length === 0) {
      elements.reviewGrid.append(emptyState("No hay negocios pendientes de revisión."));
      return;
    }

    businesses.forEach((business) => {
      const column = document.createElement("div");
      column.className = "col-12 col-lg-6";
      const card = document.createElement("article");
      card.className = "review-card";

      const identity = document.createElement("div");
      identity.className = "review-identity";
      const logoUrl = optimizedImageUrl(business.fotoNegocio, "logo");
      if (logoUrl) {
        const logo = document.createElement("img");
        logo.className = "review-logo";
        logo.src = logoUrl;
        logo.alt = `Logo de ${business.nombreNegocio}`;
        identity.append(logo);
      }

      const titleWrap = document.createElement("div");
      const title = document.createElement("h2");
      title.textContent = business.nombreNegocio;
      const status = document.createElement("span");
      status.className = `review-status ${business.estadoVerificacion === "RECHAZADO" ? "is-rejected" : ""}`;
      status.textContent = business.estadoVerificacion === "RECHAZADO" ? "Rechazado" : "Pendiente";
      titleWrap.append(title, status);
      identity.append(titleWrap);

      const details = document.createElement("div");
      details.className = "review-details";
      [
        communityLabel(business.comunidad),
        business.direccionNegocio,
        business.telefonoNegocio,
        business.telefonoWhatsapp
      ]
        .filter(Boolean)
        .forEach((value) => {
          const detail = document.createElement("p");
          detail.textContent = value;
          details.append(detail);
        });

      const actions = document.createElement("div");
      actions.className = "review-actions";
      const approve = document.createElement("button");
      approve.className = "btn btn-primary";
      approve.type = "button";
      approve.textContent = "Aprobar";
      approve.addEventListener("click", () => updateBusinessReview(business.idNegocio, "VERIFICADO"));
      const reject = document.createElement("button");
      reject.className = "btn btn-outline-danger";
      reject.type = "button";
      reject.textContent = "Rechazar";
      reject.addEventListener("click", () => updateBusinessReview(business.idNegocio, "RECHAZADO"));
      actions.append(approve, reject);

      card.append(identity, details, actions);
      column.append(card);
      elements.reviewGrid.append(column);
    });
  } catch (error) {
    showMessage(elements.reviewMessage, `No se pudieron cargar las solicitudes: ${error.message}`, "danger");
  }
}

async function updateBusinessReview(idNegocio, estadoVerificacion) {
  hideMessage(elements.reviewMessage);
  try {
    await api(`/api/admin/negocios/${encodeURIComponent(idNegocio)}/verificacion`, {
      method: "PUT",
      body: JSON.stringify({ estadoVerificacion })
    });
    showMessage(
      elements.reviewMessage,
      estadoVerificacion === "VERIFICADO" ? "Negocio aprobado." : "Negocio rechazado.",
      "success"
    );
    await Promise.all([loadBusinessReviews(), loadCatalog()]);
  } catch (error) {
    showMessage(elements.reviewMessage, error.message, "danger");
  }
}

function showCatalog() {
  state.adminVisible = false;
  setCurrentView("catalog");
  if (location.hash.startsWith("#producto-")) {
    history.replaceState({ view: "catalog" }, "", `${location.pathname}${location.search}`);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function returnToCatalog() {
  if (history.state?.view === "details") {
    history.back();
  } else {
    showCatalog();
  }
}

function openProductForm(product = null) {
  elements.productForm.reset();
  hideMessage(elements.productFormMessage);
  document.querySelector("#product-id").value = product?.idProducto || "";
  document.querySelector("#product-name").value = product?.nombreProducto || "";
  document.querySelector("#product-description").value = product?.descripcionProducto || "";
  document.querySelector("#product-category").value = product?.categoria?.idCategoria || "";
  document.querySelector("#product-price").value = product?.precioProducto ?? "";
  elements.productImageFile.value = "";
  elements.productImagePreview.src = optimizedImageUrl(product?.portadaProducto) || "";
  elements.productImageCurrentLabel.textContent = product?.portadaProducto
    ? "Foto actual. Elige otra para reemplazarla."
    : "";
  elements.productImagePreviewWrap.classList.toggle("d-none", !product?.portadaProducto);
  document.querySelector("#product-modal-title").textContent = product ? "Editar producto" : "Agregar producto";
  document.querySelector("#save-product").textContent = product ? "Guardar cambios" : "Guardar producto";
  bootstrap.Modal.getOrCreateInstance(document.querySelector("#product-modal")).show();
}

async function saveProduct(event) {
  event.preventDefault();
  hideMessage(elements.productFormMessage);
  const id = document.querySelector("#product-id").value;
  const payload = {
    nombreProducto: document.querySelector("#product-name").value.trim(),
    descripcionProducto: document.querySelector("#product-description").value.trim(),
    idCategoria: Number(document.querySelector("#product-category").value),
    portadaProducto: null,
    precioProducto: Number(document.querySelector("#product-price").value)
  };

  try {
    const selectedImage = elements.productImageFile.files[0];
    if (selectedImage) {
      const formData = new FormData();
      formData.append("image", selectedImage);
      const uploadedImage = await api("/api/productos/imagenes", {
        method: "POST",
        body: formData
      });
      payload.portadaProducto = uploadedImage.secureUrl;
    } else if (id) {
      const currentProduct = state.products.find((product) => String(product.idProducto) === id);
      payload.portadaProducto = currentProduct?.portadaProducto || null;
    }

    await api(id ? `/api/productos/${encodeURIComponent(id)}` : "/api/productos/guardar", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(payload)
    });
    bootstrap.Modal.getOrCreateInstance(document.querySelector("#product-modal")).hide();
    showMessage(elements.adminMessage, id ? "Producto actualizado." : "Producto agregado.", "success");
    await Promise.all([loadAdminProducts(), loadCatalog()]);
  } catch (error) {
    showMessage(elements.productFormMessage, error.message, "danger");
  }
}

elements.productImageFile.addEventListener("change", () => {
  const [file] = elements.productImageFile.files;
  if (!file) return;

  const validationError = validateImageFile(file);
  if (validationError) {
    elements.productImageFile.value = "";
    showMessage(elements.productFormMessage, validationError, "danger");
    return;
  }

  hideMessage(elements.productFormMessage);
  elements.productImagePreview.src = URL.createObjectURL(file);
  elements.productImageCurrentLabel.textContent = file.name;
  elements.productImagePreviewWrap.classList.remove("d-none");
});

elements.businessLogoFile.addEventListener("change", async () => {
  const [file] = elements.businessLogoFile.files;
  if (!file) return;
  const validationError = validateImageFile(file);
  if (validationError) {
    elements.businessLogoFile.value = "";
    showMessage(elements.adminMessage, validationError, "danger");
    return;
  }

  hideMessage(elements.adminMessage);
  try {
    await uploadBusinessLogo(file);
    elements.businessLogoFile.value = "";
    showMessage(elements.adminMessage, "Logo actualizado.", "success");
  } catch (error) {
    showMessage(elements.adminMessage, error.message, "danger");
  }
});

async function deleteProduct(product) {
  if (!window.confirm(`¿Eliminar “${product.nombreProducto}”? Esta acción no se puede deshacer.`)) return;
  hideMessage(elements.adminMessage);
  try {
    await api(`/api/productos/${encodeURIComponent(product.idProducto)}`, { method: "DELETE" });
    showMessage(elements.adminMessage, "Producto eliminado.", "success");
    await Promise.all([loadAdminProducts(), loadCatalog()]);
  } catch (error) {
    showMessage(elements.adminMessage, error.message, "danger");
  }
}

function logout() {
  state.token = null;
  state.business = null;
  state.isAdmin = false;
  sessionStorage.removeItem("market-token");
  sessionStorage.removeItem("market-business");
  sessionStorage.removeItem("market-admin");
  updateAuthControls();
  showCatalog();
}

let searchTimer;
elements.search.addEventListener("input", () => {
  updateClearSearchButton();
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.page = 1;
    renderCatalog();
  }, 200);
});
elements.clearSearch.addEventListener("click", () => {
  clearTimeout(searchTimer);
  elements.search.value = "";
  state.page = 1;
  updateClearSearchButton();
  renderCatalog();
  elements.search.focus();
});
elements.sort.addEventListener("change", () => {
  state.sort = elements.sort.value;
  state.page = 1;
  renderCatalog();
});
elements.communityFilter.addEventListener("change", () => {
  state.community = elements.communityFilter.value;
  state.page = 1;
  renderCatalog();
});
document.querySelector("#search-button").addEventListener("click", () => {
  state.page = 1;
  renderCatalog();
});
document.querySelector("#new-product").addEventListener("click", () => openProductForm());
document.querySelector("#footer-catalog").addEventListener("click", showCatalog);
document.querySelector("#footer-register").addEventListener("click", () => {
  if (!elements.loginForm.classList.contains("d-none")) elements.authSwitch.click();
  bootstrap.Modal.getOrCreateInstance(document.querySelector("#login-modal")).show();
});
document.querySelector("#footer-year").textContent = new Date().getFullYear();
elements.adminOpen.addEventListener("click", () => {
  if (state.currentView === "admin" || state.currentView === "review") showCatalog();
  else if (state.isAdmin) openReviewPanel();
  else openAdminPanel();
});
elements.detailBack.addEventListener("click", returnToCatalog);
window.addEventListener("popstate", (event) => {
  const productId = event.state?.productId
    || location.hash.match(/^#producto-(.+)$/)?.[1];
  if (productId) {
    const product = state.products.find(
      (item) => String(item.idProducto) === decodeURIComponent(productId)
    );
    if (product) {
      openProductDetails(product, false);
      return;
    }
  }
  if (state.currentView === "details") showCatalog();
});
elements.logout.addEventListener("click", logout);
elements.productForm.addEventListener("submit", saveProduct);

elements.authSwitch.addEventListener("click", () => {
  const isLogin = !elements.loginForm.classList.contains("d-none");
  elements.loginForm.classList.toggle("d-none", isLogin);
  elements.registerForm.classList.toggle("d-none", !isLogin);
  elements.authSwitchPrompt.textContent = isLogin ? "¿Ya tienes cuenta?" : "¿Aún no tienes cuenta?";
  elements.authSwitch.textContent = isLogin ? "Inicia sesión" : "Registra tu negocio";
  document.querySelector("#login-title").textContent = isLogin ? "Registra tu negocio" : "Accede a tu negocio";
  hideMessage(elements.authMessage);
});

elements.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage(elements.authMessage);
  try {
    await login(
      document.querySelector("#login-name").value.trim(),
      document.querySelector("#login-password").value
    );
    elements.loginForm.reset();
  } catch (error) {
    showMessage(elements.authMessage, error.message, "danger");
  }
});

elements.registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage(elements.authMessage);
  const logoFile = elements.registerLogo.files[0];
  const imageError = validateImageFile(logoFile);
  if (imageError) {
    showMessage(elements.authMessage, imageError, "danger");
    return;
  }

  const business = {
    nombreNegocio: document.querySelector("#register-name").value.trim(),
    direccionNegocio: document.querySelector("#register-address").value.trim(),
    comunidad: elements.registerCommunity.value,
    telefonoNegocio: elements.registerPhone.value.trim(),
    telefonoWhatsapp: elements.registerWhatsapp.value.trim(),
    mapaEmbedUrl: validMapsEmbedUrl(elements.registerMapUrl.value),
    fotoNegocio: null,
    passwordNegocio: document.querySelector("#register-password").value
  };
  if (!business.mapaEmbedUrl) {
    showMessage(elements.authMessage, "Agrega un enlace de inserción válido de Google Maps.", "danger");
    return;
  }
  try {
    const formData = new FormData();
    formData.append("negocio", new Blob([JSON.stringify(business)], { type: "application/json" }));
    formData.append("logo", logoFile);
    await api("/api/negocios/guardar", { method: "POST", body: formData });
    elements.registerForm.reset();
    elements.registerForm.classList.add("d-none");
    elements.loginForm.classList.remove("d-none");
    elements.authSwitchPrompt.textContent = "¿Aún no tienes cuenta?";
    elements.authSwitch.textContent = "Registra tu negocio";
    document.querySelector("#login-title").textContent = "Accede a tu negocio";
    showMessage(
      elements.authMessage,
      "Solicitud enviada. Podrás iniciar sesión y publicar productos cuando el administrador apruebe tu negocio.",
      "success"
    );
  } catch (error) {
    showMessage(elements.authMessage, error.message, "danger");
  }
});

elements.businessContactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage(elements.businessContactMessage);
  const mapaEmbedUrl = validMapsEmbedUrl(elements.businessMapUrl.value);
  if (!mapaEmbedUrl) {
    showMessage(
      elements.businessContactMessage,
      "Agrega el enlace de inserción de Google Maps (Compartir → Insertar un mapa).",
      "danger"
    );
    return;
  }

  const payload = {
    direccionNegocio: elements.businessAddress.value.trim(),
    comunidad: elements.businessCommunity.value,
    telefonoNegocio: elements.businessPhone.value.trim(),
    telefonoWhatsapp: elements.businessWhatsapp.value.trim(),
    mapaEmbedUrl
  };

  try {
    const updatedBusiness = await api(
      `/api/negocios/${encodeURIComponent(state.business.idNegocio)}`,
      { method: "PUT", body: JSON.stringify(payload) }
    );
    state.business = { ...state.business, ...updatedBusiness };
    sessionStorage.setItem("market-business", JSON.stringify(state.business));
    showMessage(elements.businessContactMessage, "Datos del negocio guardados.", "success");
    if (state.currentView === "details") {
      const currentProduct = state.products.find(
        (product) => String(product.idProducto) === history.state?.productId
      );
      if (currentProduct) {
        currentProduct.negocio = { ...currentProduct.negocio, ...updatedBusiness };
        openProductDetails(currentProduct, false);
      }
    }
  } catch (error) {
    showMessage(elements.businessContactMessage, error.message, "danger");
  }
});

document.querySelector("#login-modal").addEventListener("hidden.bs.modal", () => {
  elements.loginForm.classList.remove("d-none");
  elements.registerForm.classList.add("d-none");
  elements.authSwitchPrompt.textContent = "¿Aún no tienes cuenta?";
  elements.authSwitch.textContent = "Registra tu negocio";
  document.querySelector("#login-title").textContent = "Accede a tu negocio";
  hideMessage(elements.authMessage);
});

updateAuthControls();
loadCatalog();