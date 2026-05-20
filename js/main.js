function MainModule(listingsID = "#listings") {
  const me = {};

  const listingsElement = document.querySelector(listingsID);
  const inSearch = document.querySelector("#inSearch");
  const inSort = document.querySelector("#inSort");
  const btnFavToggle = document.querySelector("#btnFavToggle");
  const favCount = document.querySelector("#favCount");
  const modalEl = document.querySelector("#listingModal");
  const modalBody = document.querySelector("#listingModalBody");
  const modalLabel = document.querySelector("#listingModalLabel");

  let allListings = [];
  let favorites = new Set(JSON.parse(localStorage.getItem("airbnb_favs") || "[]"));
  let showFavsOnly = false;

  function parseAmenities(raw) {
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "string") {
      try { return JSON.parse(raw); } catch { return []; }
    }
    return [];
  }

  function priceNumber(price) {
    if (price == null) return 0;
    const n = parseFloat(String(price).replace(/[^0-9.]/g, ""));
    return isNaN(n) ? 0 : n;
  }

  function escapeHTML(s) {
    if (s == null) return "";
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function cleanDescription(s) {
    if (!s) return "No description available.";
    return s.replace(/<br\s*\/?>/gi, " ").replace(/\s+/g, " ").trim();
  }

  function getListingCode(listing) {
    const amenities = parseAmenities(listing.amenities);
    const isFav = favorites.has(listing.id);
    const isSuperhost = listing.host_is_superhost === "t";
    const rating = listing.review_scores_rating;
    const desc = cleanDescription(listing.description);

    return `<div class="col-4">
      <div class="listing card" data-id="${listing.id}">
        <button class="fav-btn ${isFav ? "active" : ""}" data-fav-id="${listing.id}">
          <i class="bi ${isFav ? "bi-heart-fill" : "bi-heart"}"></i>
        </button>
        ${isSuperhost ? `<span class="superhost-badge">Superhost</span>` : ""}
        <img
          src="${escapeHTML(listing.picture_url)}"
          class="card-img-top"
          alt="AirBNB Listing"
          onerror="this.src='https://placehold.co/400x300?text=No+Image'"
        />
        <div class="card-body">
          <h2 class="card-title">${escapeHTML(listing.name)}</h2>
          ${rating ? `<div class="rating"><i class="bi bi-star-fill"></i> ${rating} (${listing.number_of_reviews || 0})</div>` : ""}
          <p class="card-text description">${escapeHTML(desc)}</p>
          <div class="amenity-pills">
            ${amenities.slice(0, 3).map(a => `<span class="amenity-pill">${escapeHTML(a)}</span>`).join("")}
            ${amenities.length > 3 ? `<span class="amenity-pill">+${amenities.length - 3} more</span>` : ""}
          </div>
          <div class="host-row">
            <div class="host-info">
              <img
                src="${escapeHTML(listing.host_thumbnail_url || listing.host_picture_url || "")}"
                class="host-avatar"
                alt="${escapeHTML(listing.host_name)}"
              />
              <span class="host-name">${escapeHTML(listing.host_name || "Host")}</span>
            </div>
            <div class="price-tag">${escapeHTML(listing.price || "")}<small>/night</small></div>
          </div>
        </div>
      </div>
    </div>
    `;
  }

  function openModal(listing) {
    const amenities = parseAmenities(listing.amenities);
    const desc = cleanDescription(listing.description);
    const hostAbout = cleanDescription(listing.host_about || "");

    modalLabel.textContent = listing.name || "Listing";
    modalBody.innerHTML = `
      <img src="${escapeHTML(listing.picture_url)}" class="modal-thumb" alt="${escapeHTML(listing.name)}" />
      <div class="d-flex justify-content-between mb-3">
        <div>
          <h6>${escapeHTML(listing.property_type || "")}</h6>
          <small class="text-muted">
            ${listing.accommodates || "?"} guests · ${listing.bedrooms ?? "?"} bedrooms · ${escapeHTML(listing.bathrooms_text || "")}
          </small>
        </div>
        <div class="price-tag">${escapeHTML(listing.price || "")}<small>/night</small></div>
      </div>
      ${listing.review_scores_rating ? `<div class="rating mb-3"><i class="bi bi-star-fill"></i> ${listing.review_scores_rating} · ${listing.number_of_reviews || 0} reviews</div>` : ""}
      <p>${escapeHTML(desc)}</p>
      <hr />
      <div class="d-flex gap-3 mb-3">
        <img src="${escapeHTML(listing.host_picture_url || "")}" class="host-avatar" style="width:50px;height:50px;" alt="" 
        onerror="this.src='https://placehold.co/32?text=H'"/>
        <div>
          <strong>Hosted by ${escapeHTML(listing.host_name || "Host")}</strong>
          ${listing.host_is_superhost === "t" ? ` <span class="badge bg-danger">Superhost</span>` : ""}
          ${hostAbout ? `<p class="small mt-1">${escapeHTML(hostAbout.substring(0, 250))}${hostAbout.length > 250 ? "..." : ""}</p>` : ""}
        </div>
      </div>
      <hr />
      <h6>Amenities (${amenities.length})</h6>
      <div>
        ${amenities.map(a => `<span class="amenity-pill">${escapeHTML(a)}</span>`).join(" ")}
      </div>
    `;

    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  function toggleFavorite(id) {
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    localStorage.setItem("airbnb_favs", JSON.stringify([...favorites]));
    applyFilters();
  }

  function applyFilters() {
    let result = [...allListings];

    const q = (inSearch.value || "").trim().toLowerCase();
    if (q) {
      result = result.filter(l => (l.name || "").toLowerCase().includes(q));
    }

    if (showFavsOnly) {
      result = result.filter(l => favorites.has(l.id));
    }

    const sortVal = inSort.value;
    if (sortVal === "price-asc") result.sort((a, b) => priceNumber(a.price) - priceNumber(b.price));
    else if (sortVal === "price-desc") result.sort((a, b) => priceNumber(b.price) - priceNumber(a.price));
    else if (sortVal === "rating-desc") result.sort((a, b) => (b.review_scores_rating || 0) - (a.review_scores_rating || 0));
    else if (sortVal === "name-asc") result.sort((a, b) => (a.name || "").localeCompare(b.name || ""));

    redraw(result);
    favCount.textContent = favorites.size;
  }

  function redraw(listings) {
    listingsElement.innerHTML = listings.map(getListingCode).join("\n");
  }

  async function loadData() {
    const res = await fetch("./airbnb_sf_listings_500.json");
    const listings = await res.json();
    allListings = listings.slice(0, 50);
    applyFilters();
  }
  
  listingsElement.addEventListener("click", (e) => {
    const favBtn = e.target.closest(".fav-btn");
    if (favBtn) {
      e.stopPropagation();
      toggleFavorite(Number(favBtn.dataset.favId));
      return;
    }
    const card = e.target.closest(".listing");
    if (card) {
      const listing = allListings.find(l => l.id === Number(card.dataset.id));
      if (listing) openModal(listing);
    }
  });

  inSearch.addEventListener("input", applyFilters);
  inSort.addEventListener("change", applyFilters);
  btnFavToggle.addEventListener("click", () => {
    showFavsOnly = !showFavsOnly;
    btnFavToggle.classList.toggle("btn-danger", showFavsOnly);
    btnFavToggle.classList.toggle("btn-outline-danger", !showFavsOnly);
    applyFilters();
  });

  me.redraw = redraw;
  me.loadData = loadData;

  return me;
}

const main = MainModule();
main.loadData();
