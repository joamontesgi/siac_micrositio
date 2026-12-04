(function () {
  var el = document.getElementById("siac-visit-count");
  if (!el) return;

  var api = "/api/visitas";
  var sessionKey = "siac_visit_recorded";

  function show(total) {
    el.textContent =
      typeof total === "number" && total >= 0
        ? total.toLocaleString("es-CO")
        : "—";
  }

  (async function () {
    try {
      var res = await fetch(api, { method: "GET", credentials: "same-origin" });
      if (!res.ok) throw new Error("fetch");
      var data = await res.json();

      if (!sessionStorage.getItem(sessionKey)) {
        res = await fetch(api, { method: "POST", credentials: "same-origin" });
        if (res.ok) data = await res.json();
        sessionStorage.setItem(sessionKey, "1");
      }

      show(data.total);
    } catch {
      show(null);
    }
  })();
})();