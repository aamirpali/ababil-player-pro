var ababilDOMReady = function (callback) {
  document.readyState === "interactive" || document.readyState === "complete"
    ? callback()
    : document.addEventListener("DOMContentLoaded", callback);
};
ababilDOMReady(function () {
  const url = window?.parent?.ababilComponents?.url || window.ababilComponents?.url;
  if (url) {
    var script = document.createElement("script");
    script.type = "module";
    script.src = url;
    document.getElementsByTagName("head")[0].appendChild(script);
  }
});
