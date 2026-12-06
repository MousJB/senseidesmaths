// Version sans serveur : les appels /api/... sont traités par le code Python dans le navigateur.
(() => {
  const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.28.3/full/";
  const reseau = window.fetch.bind(window);
  const charger = (src) => new Promise((ok, ko) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = ko; document.head.append(s);
  });
  const moteur = (async () => {
    await charger(PYODIDE + "pyodide.js");
    const py = await loadPyodide({ indexURL: PYODIDE });
    await py.loadPackage("sympy");
    const zip = await (await reseau("ninsu.zip")).arrayBuffer();
    py.unpackArchive(zip, "zip");
    return py.pyimport("pont");
  })();
  const bandeau = () => document.getElementById("chargement");
  moteur.then(() => bandeau()?.remove(),
    () => { if (bandeau()) bandeau().textContent = "Chargement impossible : vérifie ta connexion, puis recharge la page."; });
  window.fetch = async (url, options = {}) => {
    if (typeof url !== "string" || !url.startsWith("/api/")) return reseau(url, options);
    const [statut, data] = JSON.parse((await moteur).appel(url.slice(5), options.body || ""));
    return new Response(JSON.stringify(data), { status: statut });
  };
})();
