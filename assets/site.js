(function () {
  var menus = document.querySelectorAll(".more-menu, .toolbox-menu");
  if (!menus.length) return;

  function bind(menu) {
    var summary = menu.querySelector("summary");

    menu.addEventListener("pointerenter", function (event) {
      if (event.pointerType === "mouse") menu.open = true;
    });

    menu.addEventListener("pointerleave", function (event) {
      if (event.pointerType === "mouse") menu.open = false;
    });

    document.addEventListener("pointerdown", function (event) {
      if (!menu.contains(event.target)) menu.open = false;
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.open) {
        menu.open = false;
        summary.focus();
      }
    });

    menu.addEventListener("click", function (event) {
      if (event.target.closest(".more-menu-panel a")) menu.open = false;
    });
  }

  menus.forEach(bind);

  function openToolbox() {
    var toolbox = document.querySelector(".toolbox-menu");
    if (toolbox) toolbox.open = true;
  }

  function openMenuFromHash() {
    if (location.hash === "#toolbox") openToolbox();
  }

  document.addEventListener("click", function (event) {
    if (event.target.closest('a[href="#toolbox"]')) openToolbox();
  });

  openMenuFromHash();
  window.addEventListener("hashchange", openMenuFromHash);
})();
