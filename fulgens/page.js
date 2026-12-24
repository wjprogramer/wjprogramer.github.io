// Fulgens 法律頁與支援頁共用：依網址參數決定亮暗與語言。
//
//   ?theme=light|dark  App 目前實際的亮暗。沒帶就跟系統。
//   ?lang=<語言代碼>    App 目前的語言，例如 zh_Hant、en、ja。zh 開頭顯示中文，其他都顯示英文。
//                      沒帶時：網址有 #en 就顯示英文，否則照瀏覽器的語言清單，
//                      先遇到中文或英文就用哪個（例如日文、中文、英文 → 中文），都沒有就英文。
//
// 已經上架的 App 會一直用這兩個參數開頁面，所以不要改名字或意思。
// 放在 <head>、不加 defer：畫面出現前就要決定好，才不會先閃一下別的顏色或語言。
(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);

  var theme = params.get('theme');
  if (theme !== 'light' && theme !== 'dark') theme = null;
  if (theme) root.dataset.theme = theme;

  function toShown(code) {
    return /^zh/i.test(code || '') ? 'zh' : 'en';
  }

  function show(lang) {
    root.dataset.show = lang;
    root.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  }

  function query(lang) {
    return '?lang=' + lang + (theme ? '&theme=' + theme : '');
  }

  // 頁面之間的連結帶著目前的語言與亮暗走
  function updateLinks() {
    var lang = root.dataset.show;
    document.querySelectorAll('a[data-page]').forEach(function (a) {
      a.setAttribute('href', a.dataset.page + query(lang));
    });
    document.querySelectorAll('.lang-switch a').forEach(function (a) {
      a.setAttribute('href', query(a.dataset.lang));
      if (a.dataset.lang === lang) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  if (params.get('lang')) show(toShown(params.get('lang')));
  else if (location.hash === '#en') show('en');
  else {
    var known = (navigator.languages || [navigator.language]).filter(function (code) {
      return /^(zh|en)/i.test(code);
    });
    show(toShown(known[0]));
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateLinks();
    document.querySelectorAll('.lang-switch a').forEach(function (a) {
      a.addEventListener('click', function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        show(a.dataset.lang);
        history.replaceState(null, '', query(a.dataset.lang));
        updateLinks();
      });
    });
  });
})();
