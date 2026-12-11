// Shared header + footer for every page. Edit the links here once and
// they update everywhere.
(function () {
  var LINKS = [
    { href: "index.html", label: "Home" },
    { href: "projects.html", label: "Projects" },
    { href: "about.html", label: "About" },
    { href: "contact.html", label: "Contact" },
  ];
  var EMAIL = "mailto:keyur.rana001@gmail.com";
  var LINKEDIN = "https://www.linkedin.com/in/KeyRana/";
  var GITHUB = "https://github.com/keyur123222";

  var page = location.pathname.split("/").pop() || "index.html";

  var navItems = LINKS.map(function (l) {
    var current = l.href === page ? ' aria-current="page"' : "";
    return '<li><a href="' + l.href + '"' + current + ">" + l.label + "</a></li>";
  }).join("");

  var header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML =
      '<nav class="nav container" aria-label="Main">' +
      '<a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">KR</span>Keyur Rana</a>' +
      '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-links">' +
      '<span class="visually-hidden">Menu</span><span class="bar"></span><span class="bar"></span><span class="bar"></span></button>' +
      '<ul class="nav-links" id="nav-links">' + navItems +
      '<li><a class="nav-cta" href="' + LINKEDIN + '" target="_blank" rel="noopener">LinkedIn</a></li></ul>' +
      "</nav>";

    var toggle = header.querySelector(".nav-toggle");
    var list = header.querySelector(".nav-links");
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      list.classList.toggle("open", !open);
    });

    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  var footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML =
      '<div class="container footer-inner">' +
      '<p class="egg">&copy; ' + new Date().getFullYear() + " Keyur Rana</p>" +
      '<ul class="footer-links">' +
      '<li><a href="' + LINKEDIN + '" target="_blank" rel="noopener">LinkedIn</a></li>' +
      '<li><a href="' + GITHUB + '" target="_blank" rel="noopener">GitHub</a></li>' +
      '<li><a href="' + EMAIL + '">Email</a></li>' +
      "</ul></div>";
  }

  // Easter egg: tap the footer copyright 5 times quickly, or enter the
  // Konami code, to visit the original (pre-redesign) site in /classic/.
  function goClassic() {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      location.href = "classic/index.html";
      return;
    }
    var flash = document.createElement("div");
    flash.className = "egg-flash";
    document.body.appendChild(flash);
    setTimeout(function () {
      location.href = "classic/index.html";
    }, 650);
  }

  var egg = footer && footer.querySelector(".egg");
  if (egg) {
    var taps = 0, resetTimer;
    egg.addEventListener("click", function () {
      taps++;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(function () { taps = 0; }, 1500);
      if (taps >= 5) {
        taps = 0;
        goClassic();
      }
    });
  }

  var KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  var pos = 0;
  document.addEventListener("keydown", function (e) {
    var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = key === KONAMI[pos] ? pos + 1 : key === KONAMI[0] ? 1 : 0;
    if (pos === KONAMI.length) {
      pos = 0;
      goClassic();
    }
  });
})();
