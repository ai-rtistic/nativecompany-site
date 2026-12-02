/*
 * native 파비콘 깜빡임 (브랜드 가이드 2026-12-02, 심볼 m2)
 * 탭의 파비콘에서 블록 커서가 천천히 깜빡인다. "지금 쓰는 중".
 * 사용: <link rel="icon" href="/favicon.svg" type="image/svg+xml"> 를 두고 이 파일을 페이지 끝에서 불러온다.
 *  - '움직임 줄이기'를 켠 사용자에게는 깜빡이지 않는다.
 *  - 브라우저가 SVG 파비콘을 지원하지 않으면 favicon.ico가 그대로 보인다.
 */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
    '<rect width="32" height="32" rx="7" fill="#0B0B0C"/>' +
    '<path d="M8.809505558013916 22.89H5.059351778030395V9.102890625H8.632728910446167V11.519791736602784H8.781719064712524Q9.27180585861206 10.301999464035035 10.341086840629577 9.613577857017518Q11.410367822647094 8.92515625 12.933805322647094 8.92515625Q14.370052433013916 8.92515625 15.43981227874756 9.546747698783875Q16.509572124481203 10.16833914756775 17.095233297348024 11.33630789756775Q17.680894470214845 12.50427664756775 17.680894470214845 14.101490154266358V22.89H13.930740690231323V14.756857767105103Q13.930740690231323 13.906033172607422 13.64162323474884 13.302407636642457Q13.352505779266357 12.69878210067749 12.79798469543457 12.371578707695008Q12.243463611602783 12.044375314712525 11.454438781738281 12.044375314712525Q10.668767547607422 12.044375314712525 10.068495607376098 12.382597222328187Q9.468223667144775 12.720819129943848 9.138864612579345 13.36300946712494Q8.809505558013916 14.00519980430603 8.809505558013916 14.900098457336426Z" fill="#FFFFFF"/>';
  var cursor = '<rect x="20.92" y="9.11" width="7.5" height="13.78" rx=".7" fill="#2B5BFF"/>';
  function url(withCursor) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(head + (withCursor ? cursor : '') + '</svg>');
  }
  var link = document.querySelector('link[rel~="icon"][type="image/svg+xml"]') || document.querySelector('link[rel~="icon"]');
  if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
  var on = url(true), off = url(false), show = true;
  link.type = 'image/svg+xml';
  link.href = on;
  setInterval(function () { show = !show; link.href = show ? on : off; }, 650);
})();
