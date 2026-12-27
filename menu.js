/* UNICK side menu: 3-line button top right, slide-in panel with every page.
   Injected by a single <script src="/menu.js" defer></script> on each page. */
(function () {
  "use strict";
  if (window.__unickMenu) return;
  window.__unickMenu = true;

  var NAVY = "#0b1a2b", NAVY2 = "#132e4b", GOLD = "#e2bd78", ORANGE = "#F58220";

  var MAIN = [
    ["Home", "/"],
    ["Services", "/#services"],
    ["Fees & payment", "/#feecheck"],
    ["GST Software", "/gst-software/"],
    ["Free GST tools", "/gst-tools.html"],
    ["HSN code finder", "https://hsn.udecs.store"],
    ["New Employee registration", "/preview/employee-registration.html"],
    ["Customer login", "/panel.html"],
    ["My documents", "/my-documents.html"],
    ["Management portal", "/dashboard.html"],
    ["Contact", "/#contact"]
  ];
  var POL = [
    ["Payment policy", "/payment-policy.html"],
    ["Refund & returns", "/refund-policy.html"],
    ["Privacy policy", "/privacy-policy.html"],
    ["Terms & conditions", "/terms.html"]
  ];

  var css = ""
    + ".umk-btn{display:inline-flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;width:42px;height:42px;flex:0 0 auto;border-radius:12px;border:1px solid rgba(226,189,120,.5);background:rgba(11,26,43,.92);cursor:pointer;padding:0;margin-left:2px;-webkit-tap-highlight-color:transparent}"
    + ".umk-btn span{display:block;width:18px;height:2px;border-radius:2px;background:#fff;transition:transform .18s ease,opacity .18s ease}"
    + ".umk-btn:hover{border-color:" + GOLD + "}"
    + ".umk-btn[aria-expanded=true] span:nth-child(1){transform:translateY(6px) rotate(45deg)}"
    + ".umk-btn[aria-expanded=true] span:nth-child(2){opacity:0}"
    + ".umk-btn[aria-expanded=true] span:nth-child(3){transform:translateY(-6px) rotate(-45deg)}"
    + ".umk-btn-abs{position:absolute;top:10px;right:12px}"
    + ".umk-float{position:fixed;top:12px;right:12px;z-index:9997;box-shadow:0 6px 20px rgba(0,0,0,.28)}"
    + ".umk-scrim{position:fixed;inset:0;background:rgba(4,10,20,.55);backdrop-filter:blur(2px);opacity:0;pointer-events:none;transition:opacity .22s ease;z-index:9998}"
    + ".umk-scrim.on{opacity:1;pointer-events:auto}"
    + ".umk-panel{position:fixed;top:0;right:0;bottom:0;width:min(86vw,352px);background:linear-gradient(160deg," + NAVY2 + "," + NAVY + " 55%,#08131f);color:#fff;z-index:9999;transform:translateX(102%);transition:transform .26s cubic-bezier(.4,0,.2,1);display:flex;flex-direction:column;box-shadow:-18px 0 50px rgba(0,0,0,.35);overflow-y:auto;-webkit-overflow-scrolling:touch}"
    + ".umk-panel.on{transform:translateX(0)}"
    + ".umk-head{padding:18px 18px 14px;border-bottom:1px solid rgba(255,255,255,.1);display:flex;align-items:flex-start;justify-content:space-between;gap:12px}"
    + ".umk-head b{display:block;font:700 13px/1.3 Manrope,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:" + GOLD + "}"
    + ".umk-head i{display:block;height:3px;width:46px;margin:8px 0 0;background:" + ORANGE + ";border-radius:2px}"
    + ".umk-head small{display:block;margin-top:8px;font-size:11.5px;color:rgba(255,255,255,.55);letter-spacing:.02em}"
    + ".umk-x{border:1px solid rgba(255,255,255,.22);background:transparent;color:#fff;width:34px;height:34px;border-radius:10px;font-size:17px;line-height:1;cursor:pointer;flex:0 0 auto}"
    + ".umk-list{list-style:none;margin:0;padding:6px 0 18px}"
    + ".umk-list a{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 18px;color:#fff;text-decoration:none;font:600 15px/1.25 Manrope,system-ui,sans-serif;border-bottom:1px solid rgba(255,255,255,.07)}"
    + ".umk-list a:hover,.umk-list a:focus-visible{background:rgba(226,189,120,.12)}"
    + ".umk-list a em{font-style:normal;color:" + GOLD + ";font-size:15px;opacity:.9}"
    + ".umk-sec{padding:14px 18px 6px;font:700 10.5px/1 Manrope,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.45)}"
    + ".umk-list.pol a{font-size:13.5px;font-weight:500;padding:11px 18px;color:rgba(255,255,255,.85)}"
    + ".umk-foot{padding:14px 18px 22px;font-size:11.5px;line-height:1.6;color:rgba(255,255,255,.5);border-top:1px solid rgba(255,255,255,.1)}"
    + "@media(max-width:560px){.umk-panel{width:min(92vw,340px)}}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "umk-btn";
  btn.setAttribute("aria-label", "Open menu");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "umkPanel");
  btn.innerHTML = "<span></span><span></span><span></span>";

  var mount = document.querySelector("header .navr") || document.querySelector("header .nav");
  if (mount) {
    mount.appendChild(btn);
  } else {
    var box = document.querySelector("header") || document.querySelector(".topbar") || document.querySelector("nav");
    if (box) {
      if (getComputedStyle(box).position === "static") box.style.position = "relative";
      btn.classList.add("umk-btn-abs");
      box.appendChild(btn);
    } else {
      btn.classList.add("umk-float");
      document.body.appendChild(btn);
    }
  }

  function items(list) {
    return list.map(function (it) {
      return '<li><a href="' + it[1] + '">' + it[0] + '<em>&rsaquo;</em></a></li>';
    }).join("");
  }

  var scrim = document.createElement("div");
  scrim.className = "umk-scrim";

  var panel = document.createElement("div");
  panel.className = "umk-panel";
  panel.id = "umkPanel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", "Site menu");
  panel.innerHTML =
    '<div class="umk-head"><div><b>UNICK Digital Solutions</b><i></i><small>Every page in one place</small></div>' +
    '<button type="button" class="umk-x" aria-label="Close menu">&times;</button></div>' +
    '<ul class="umk-list">' + items(MAIN) + '</ul>' +
    '<div class="umk-sec">Policies</div>' +
    '<ul class="umk-list pol">' + items(POL) + '</ul>' +
    '<div class="umk-foot">UNICK DIGITAL E-COMMERCE SOLUTIONS<br>GSTIN 19AODPH1519N1ZS<br>WhatsApp &amp; SMS +91 98454 85437</div>';

  document.body.appendChild(scrim);
  document.body.appendChild(panel);

  var lastFocus = null;

  function open() {
    lastFocus = document.activeElement;
    scrim.classList.add("on");
    panel.classList.add("on");
    btn.setAttribute("aria-expanded", "true");
    btn.setAttribute("aria-label", "Close menu");
    document.documentElement.style.overflow = "hidden";
    var first = panel.querySelector("a, button");
    if (first) first.focus();
  }

  function close() {
    scrim.classList.remove("on");
    panel.classList.remove("on");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Open menu");
    document.documentElement.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  btn.addEventListener("click", function () {
    if (panel.classList.contains("on")) close(); else open();
  });
  scrim.addEventListener("click", close);
  panel.querySelector(".umk-x").addEventListener("click", close);
  panel.addEventListener("click", function (e) {
    if (e.target.closest("a")) close();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("on")) close();
  });
})();
