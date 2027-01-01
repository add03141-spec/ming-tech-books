(function () {
  "use strict";
  var books = Array.isArray(window.MING_BOOKS) ? window.MING_BOOKS : [];
  var root = document.body.dataset.root || "";
  var paths = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    external: '<path d="M7 17 17 7M7 7h10v10"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    expand: '<path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.1.1l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.1-.1l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7"/>'
  };
  function icon(n) {
    return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + paths[n] + '</svg>';
  }
  function e(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }
  function safe(v) {
    if (typeof v !== "string" || !v.trim()) return "";
    try {
      var u = new URL(v.trim());
      return (u.protocol === "https:" || u.protocol === "http:") ? v.trim() : "";
    } catch (_) { return ""; }
  }
  function pending(b) { return b.price == null || b.price === ""; }
  function price(b) {
    if (pending(b)) return "Price to be announced";
    var n = Number(b.price);
    if (!isFinite(n)) return String(b.price);
    if (n === 0) return "Free";
    var amount = Number.isInteger(n) ? String(n) : n.toFixed(2);
    return !b.currency || b.currency === "USD" ? "$" + amount : b.currency + " " + amount;
  }
  function paragraphs(items) {
    if (typeof items === "string") items = [items];
    return (items || []).map(function (p) { return "<p>" + e(p) + "</p>"; }).join("");
  }
  function img(im, cls, eager, sizes, decorative) {
    if (!im || !im.src) return "";
    var set = im.small ? ' srcset="' + e(root + im.small) + ' 480w, ' + e(root + im.src) + ' ' + Number(im.width || 800) + 'w" sizes="' + e(sizes) + '"' : "";
    return '<img class="' + e(cls || "") + '" src="' + e(root + im.src) + '"' + set +
      ' width="' + Number(im.width || 800) + '" height="' + Number(im.height || 1200) +
      '" alt="' + e(decorative ? "" : im.alt) + '" ' + (eager ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">';
  }
  function buy(b, empty) {
    var count = 0;
    var links = [["gumroad","Buy on Gumroad"],["payhip","Buy on Payhip"],["books2read","All ebook stores"],["googlePlay","Google Play"]];
    var body = links.map(function (item) {
      var url = safe((b.buy || {})[item[0]]);
      if (!url) return "";
      var style = count++ === 0 ? "btn-primary" : "btn-secondary";
      return '<a class="btn ' + style + ' buy-btn" href="' + e(url) + '" target="_blank" rel="noopener noreferrer"><span>' +
        e(item[1]) + '</span>' + icon("external") + '<span class="sr-only"> (opens in a new tab)</span></a>';
    }).join("");
    if (!count && empty) body = '<p class="unavailable">Coming soon. Purchase links will appear here when this book is available.</p>';
    return '<div class="buy-group" data-buy="' + e(b.slug) + '" data-empty="' + (empty ? 1 : 0) + '">' + body + '</div>';
  }
  function facts(b) {
    var items = [(b.formats || ["EPUB","PDF"]).map(e).join(" &amp; "), "One-time purchase", "Instant download"];
    if (b.wordCount) items.push(b.wordCountLabel ? e(b.wordCountLabel) : Number(b.wordCount).toLocaleString("en-US") + " words");
    return '<ul class="facts">' + items.map(function (i) { return "<li>" + i + "</li>"; }).join("") + "</ul>";
  }
  // Series labels live in the renderer so existing book data stays unchanged.
  var seriesBySlug = {
    "the-first-time-homeowners-calm-maintenance-system": ["Calm Home Series", 1],
    "the-homeowners-calm-energy-saving-system": ["Calm Home Series", 2],
    "the-everyday-calm-decluttering-system": ["Calm Home Series", 3]
  };
  function seriesHtml(b) {
    var s = b.series ? [b.series, b.seriesNumber] : seriesBySlug[b.slug];
    return s ? '<p class="series-label">' + e(s[0] + (s[1] ? " · Book " + s[1] : "")) + '</p>' : "";
  }
  function priceClass(b) { return pending(b) ? " price-pending" : ""; }

  function renderHome() {
    var catalog = document.getElementById("catalog");
    if (!catalog) return;
    catalog.classList.toggle("catalog-single", books.length === 1);
    catalog.classList.toggle("catalog-pair", books.length === 2);
    catalog.innerHTML = books.length ? books.map(function (b) {
      var url = "books/" + e(b.slug) + "/";
      return '<article class="book-card" data-card="' + e(b.slug) + '">' +
        '<a class="card-art" href="' + url + '" tabindex="-1" aria-hidden="true">' +
        img(b.cover,"cover",false,"(min-width: 900px) 300px, 65vw",true) + '</a>' +
        '<div class="card-body">' + seriesHtml(b) + '<p class="card-author">By ' + e(b.author || "Ming Tech") + '</p>' +
        '<h3><a href="' + url + '">' + e(b.title) + '</a></h3>' +
        '<p class="card-subtitle">' + e(b.subtitle) + '</p><p class="card-blurb">' + e(b.blurb) + '</p>' +
        facts(b) + '<div class="card-bottom"><p class="price' + priceClass(b) + '">' + e(price(b)) + '</p>' +
        '<a class="btn btn-green" href="' + url + '">Read more' + icon("arrow") + '<span class="sr-only"> about ' + e(b.title) + '</span></a></div>' +
        buy(b,false) + '<a class="text-link card-sample" href="' + url + '#sample">Read a free sample' + icon("arrow") + '</a></div></article>';
    }).join("") : '<p class="empty-state">There are no books on the shelf yet. Please check back soon.</p>';
    var visual = document.getElementById("hero-visual");
    var sample = document.getElementById("hero-sample");
    if (books.length) {
      var b = books[0];
      visual.innerHTML = '<a class="hero-book" href="books/' + e(b.slug) + '/" aria-label="Read more about ' + e(b.title) + '">' +
        '<span class="hero-page-stack hero-stack-one" aria-hidden="true"></span><span class="hero-page-stack hero-stack-two" aria-hidden="true"></span>' +
        img(b.cover,"cover hero-cover",true,"(min-width: 900px) 330px, 240px") + '</a>';
      sample.href = "books/" + b.slug + "/#sample";
      sample.hidden = false;
    } else {
      visual.innerHTML = "";
      sample.hidden = true;
    }
  }

  function renderBook() {
    var container = document.getElementById("book-content");
    if (!container) return;
    var slug = document.body.dataset.book;
    var b = books.find(function (x) { return x.slug === slug; });
    document.querySelectorAll("[data-buy]").forEach(function (el) { el.innerHTML = ""; });
    if (!b) {
      container.innerHTML = '<section class="section container notfound"><h1>This book is no longer listed.</h1><a class="btn btn-green" href="../../#books">Browse the books</a></section>';
      return;
    }
    var images = b.images || [];
    var sample = b.sample || {};
    var nav = [["#about-book","Overview"]];
    if ((b.toc || []).length) nav.push(["#contents","Contents"]);
    if (images.length) nav.push(["#illustrations","Illustrations"]);
    nav.push(["#sample","Free sample"]);
    var out = '<div class="detail-top"><div class="container">' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="../../">Home</a></li><li><a href="../../#books">Books</a></li><li aria-current="page">' + e(b.title) + '</li></ol></nav>' +
      '<div class="detail-hero"><div class="detail-cover">' + img(b.cover,"cover",true,"(min-width: 900px) 440px, 270px") + '</div>' +
      '<div class="detail-heading">' + (b.placeholder ? '<p class="draft-note">Placeholder content: this book is still being prepared.</p>' : "") +
      '<h1>' + e(b.title) + '</h1><p class="detail-subtitle">' + e(b.subtitle) + '</p><p class="byline">By ' + e(b.author || "Ming Tech") + '</p>' + seriesHtml(b) + '</div>' +
      '<div class="purchase" id="purchase"><p class="price detail-price' + priceClass(b) + '">' + e(price(b)) + '</p>' + buy(b,true) +
      '<a class="text-link" href="#sample">Read a free sample' + icon("arrow") + '</a>' + facts(b) + '</div></div></div></div>' +
      '<nav class="book-nav" aria-label="On this page"><div class="container">' +
      nav.map(function (n) { return '<a href="' + n[0] + '">' + n[1] + '</a>'; }).join("") + '</div></nav>' +
      '<section class="section container detail-section" id="about-book" aria-labelledby="about-book-title"><h2 id="about-book-title">About this book</h2><div class="prose">' + paragraphs(b.description) + '</div></section>';
    if ((b.learn || []).length) {
      out += '<section class="learn-section" aria-labelledby="learn-title"><div class="container detail-section"><h2 id="learn-title">What you’ll learn</h2><ul class="learn-list">' +
        b.learn.map(function (x) { return "<li>" + icon("check") + "<span>" + e(x) + "</span></li>"; }).join("") + "</ul></div></section>";
    }
    if ((b.toc || []).length) {
      out += '<section class="section container detail-section" id="contents" aria-labelledby="contents-title"><h2 id="contents-title">Table of contents</h2><ol class="toc">' +
        b.toc.map(function (x) { return "<li>" + e(x) + "</li>"; }).join("") + "</ol></section>";
    }
    if (images.length) {
      out += '<section class="illustrations" id="illustrations" aria-labelledby="illustrations-title"><div class="container"><div class="section-heading"><h2 id="illustrations-title">A look inside</h2><p>Select an illustration to view it larger.</p></div><div class="gallery gallery-' + Math.min(images.length,3) + '">' +
        images.map(function (im,i) {
          return '<figure class="gallery-item"><a class="gallery-link" href="' + e(root + im.src) + '" data-gallery aria-label="Enlarge illustration ' + (i+1) + ': ' + e(im.alt) + '">' +
            img(im,"",false,"(min-width: 900px) 370px, 100vw") + '<span class="expand" aria-hidden="true">' + icon("expand") + '</span></a><figcaption>' +
            e(im.caption || im.alt || "Illustration " + (i+1)) + "</figcaption></figure>";
        }).join("") + "</div></div></section>";
    }
    out += '<section class="section sample-section" id="sample" aria-labelledby="sample-title"><div class="sample-wrap"><div class="sample-toolbar"><h2 id="sample-title">Free sample</h2>' +
      '<div class="reading-controls" role="group" aria-label="Sample text size" hidden>' +
      ["small","medium","large"].map(function (s) {
        var label = s.charAt(0).toUpperCase() + s.slice(1);
        return '<button type="button" data-size="' + s + '" aria-pressed="' + (s === "medium") + '" aria-label="' + label + ' text">A<span class="control-label">' + label + '</span></button>';
      }).join("") + '</div></div><article class="excerpt" id="excerpt" data-text-size="medium"><h3>' + e(sample.title || b.title) + '</h3><div class="excerpt-text">' +
      paragraphs(sample.paragraphs) + '</div><p class="end-sample">End of free sample</p></article></div></section>' +
      '<section class="closing" aria-labelledby="closing-title"><div class="container closing-inner"><div><h2 id="closing-title">Get the complete book</h2><p>' + e(b.title) + '</p></div><div class="closing-buy"><p class="price' + priceClass(b) + '">' + e(price(b)) + '</p>' + buy(b,true) + '</div></div></section>';
    var related = books.filter(function (x) { return x.slug !== b.slug; });
    if (related.length) {
      out += '<section class="section container related"><div class="section-heading"><h2>More books</h2></div><div class="related-list">' +
        related.map(function (x) {
          return '<a class="related-book" href="../' + e(x.slug) + '/">' + img(x.cover,"cover",false,"90px",true) +
            '<span>' + seriesHtml(x) + '<strong>' + e(x.title) + '</strong><span>' + e(price(x)) + '</span></span></a>';
        }).join("") + '</div></section>';
    }
    out += '<div class="container detail-bottom"><a class="text-link" href="../../#books">' + icon("back") + 'Back to all books</a><button type="button" class="text-link copy-link" id="copy-link" hidden>' +
      icon("link") + 'Copy link to this book</button><p id="copy-status" role="status" aria-live="polite"></p></div>';
    container.innerHTML = out;
    document.title = b.title + " — Ming Tech Books";
  }

  function dataHash(value) {
    var bytes = new TextEncoder().encode(JSON.stringify(value));
    var h = 2166136261;
    for (var i = 0; i < bytes.length; i++) {
      h ^= bytes[i];
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(16).padStart(8, "0");
  }
  var snapshot = document.querySelector('meta[name="book-data-hash"]');
  var changed = !snapshot || snapshot.content !== dataHash(books);
  if (document.body.dataset.page === "home" && changed) renderHome();
  if (document.body.dataset.page === "book" && changed) renderBook();

  // Purchase options always come directly from the single data file.
  document.querySelectorAll("[data-buy]").forEach(function (el) {
    var b = books.find(function (x) { return x.slug === el.dataset.buy; });
    if (b) el.outerHTML = buy(b, el.dataset.empty === "1");
    else el.remove();
  });

  var excerpt = document.getElementById("excerpt");
  var controls = document.querySelector(".reading-controls");
  if (excerpt && controls) {
    controls.hidden = false;
    function setSize(size) {
      if (["small","medium","large"].indexOf(size) === -1) size = "medium";
      excerpt.dataset.textSize = size;
      controls.querySelectorAll("button").forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(btn.dataset.size === size));
      });
    }
    try { setSize(localStorage.getItem("ming-books-text-size") || "medium"); } catch (_) {}
    controls.addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-size]");
      if (!btn) return;
      setSize(btn.dataset.size);
      try { localStorage.setItem("ming-books-text-size", btn.dataset.size); } catch (_) {}
    });
  }

  var dialog = document.getElementById("lightbox");
  var gallery = Array.from(document.querySelectorAll("[data-gallery]"));
  var current = 0;
  var opener = null;
  function showImage(index) {
    current = (index + gallery.length) % gallery.length;
    var a = gallery[current];
    var source = a.querySelector("img");
    var target = document.getElementById("lightbox-image");
    target.src = a.getAttribute("href");
    target.hidden = false;
    target.alt = source.alt;
    document.getElementById("lightbox-caption").textContent = a.parentElement.querySelector("figcaption").textContent;
    document.getElementById("lightbox-count").textContent = (current + 1) + " of " + gallery.length;
    dialog.querySelector(".lightbox-controls").hidden = gallery.length < 2;
  }
  if (dialog && typeof dialog.showModal === "function") {
    gallery.forEach(function (a,i) {
      a.addEventListener("click", function (ev) {
        if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
        ev.preventDefault();
        opener = a;
        showImage(i);
        dialog.showModal();
      });
    });
    dialog.addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-action]");
      if (btn) {
        if (btn.dataset.action === "close") dialog.close();
        if (btn.dataset.action === "prev") showImage(current - 1);
        if (btn.dataset.action === "next") showImage(current + 1);
      } else if (ev.target === dialog) {
        var r = dialog.getBoundingClientRect();
        if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) dialog.close();
      }
    });
    dialog.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft") { ev.preventDefault(); showImage(current - 1); }
      if (ev.key === "ArrowRight") { ev.preventDefault(); showImage(current + 1); }
    });
    dialog.addEventListener("close", function () { if (opener) opener.focus(); });
  }

  var copy = document.getElementById("copy-link");
  if (copy && navigator.clipboard && window.isSecureContext) {
    copy.hidden = false;
    copy.addEventListener("click", function () {
      var status = document.getElementById("copy-status");
      navigator.clipboard.writeText(location.href.split("#")[0]).then(function () {
        status.textContent = "Link copied.";
      }, function () {
        status.textContent = "Could not copy the link. Copy the address from your browser instead.";
      });
    });
  }

  if ("IntersectionObserver" in window) {
    var links = Array.from(document.querySelectorAll(".book-nav a"));
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (a) {
            if (a.getAttribute("href") === "#" + entry.target.id) a.setAttribute("aria-current","location");
            else a.removeAttribute("aria-current");
          });
        }
      });
    }, {rootMargin:"-10% 0px -65% 0px", threshold:0});
    links.forEach(function (a) {
      var section = document.querySelector(a.getAttribute("href"));
      if (section) observer.observe(section);
    });
  }
  if (changed && location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
})();
