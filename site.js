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
      "<p>&copy; " + new Date().getFullYear() + " Keyur Rana</p>" +
      '<ul class="footer-links">' +
      '<li><a href="' + LINKEDIN + '" target="_blank" rel="noopener">LinkedIn</a></li>' +
      '<li><a href="' + GITHUB + '" target="_blank" rel="noopener">GitHub</a></li>' +
      '<li><a href="' + EMAIL + '">Email</a></li>' +
      "</ul></div>";
  }
})();
