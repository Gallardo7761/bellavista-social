try {
  var t = localStorage.getItem("bv-theme"), s = localStorage.getItem("bv-size");
} catch (e) {}
document.documentElement.dataset.theme = t || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
if (s) document.documentElement.dataset.size = s;
