(() => {
  if (!location.pathname.endsWith('/inventory-charts.html')) return;
  const style = document.createElement('style');
  style.textContent = `
    .inv-head{display:flex;align-items:center;gap:6px;margin:8px 0}
    .inv-head h3{flex:1;margin:0;font-size:14px}
    .inv-head button{white-space:nowrap;background:white;color:#087568;border:1px solid #b8d8d2;border-radius:7px;padding:8px;font-size:13px;cursor:pointer}
    .inv-head button[aria-pressed=true]{background:#087568;color:white}
    .inv-open{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;background:white;box-sizing:border-box;padding:8px;margin:0;border:0;border-radius:0}
    .inv-open p{display:none}
    .inv-open .inv-plot{flex:1;min-height:0;width:100%;height:auto}
    @media(orientation:portrait){.inv-open.inv-phone{width:100vh;height:100vw;transform-origin:0 0;transform:translateX(100vw) rotate(90deg)}}
  `;
  document.head.append(style);
  const frame = window.frameElement;
  const host = frame || document.documentElement;
  const root = host.ownerDocument.documentElement;
  let active, previous, overflow, scroll;
  function resize(plot) {
    if (window.Plotly && plot.data) {
      Plotly.relayout(plot, {width:plot.clientWidth, height:plot.clientHeight});
    } else if (window.echarts) {
      echarts.getInstanceByDom(plot)?.resize();
    }
  }
  function close() {
    if (!active) return;
    const {panel, plot, button, label, height} = active;
    active = null;
    panel.classList.remove('inv-open','inv-phone');
    button.textContent = label;
    button.setAttribute('aria-pressed','false');
    if (frame) frame.style.cssText = previous;
    root.style.overflow = overflow;
    document.documentElement.style.overflow = '';
    if (host.ownerDocument.fullscreenElement === host) host.ownerDocument.exitFullscreen();
    window.scrollTo(0,scroll);
    if (plot.data) Plotly.relayout(plot,{width:null,autosize:true,height});
    else resize(plot);
  }
  document.querySelectorAll('h3').forEach(title => {
    const panel = title.parentElement;
    const plot = panel.lastElementChild;
    plot.classList.add('inv-plot');
    const head = document.createElement('div');
    head.className = 'inv-head';
    title.before(head);
    head.append(title);
    ['全屏','手机全屏'].forEach((label, phone) => {
      const button = document.createElement('button');
      button.textContent = label;
      button.setAttribute('aria-pressed','false');
      head.append(button);
      button.onclick = () => {
        if (active?.button === button) return close();
        if (!active) {
          previous = host.style.cssText;
          overflow = root.style.overflow;
          scroll = window.scrollY;
          root.style.overflow = document.documentElement.style.overflow = 'hidden';
          if (frame) frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647;background:white';
          if (!phone && host.requestFullscreen) host.requestFullscreen().catch(()=>{});
        } else {
          active.button.textContent = active.label;
          active.button.setAttribute('aria-pressed','false');
        }
        active = {panel,plot,button,label,height:active?.height ?? plot.layout?.height};
        panel.classList.add('inv-open');
        panel.classList.toggle('inv-phone',Boolean(phone));
        button.textContent = '退出全屏';
        button.setAttribute('aria-pressed','true');
        requestAnimationFrame(()=>{if(active) resize(plot)});
      };
    });
  });
  window.addEventListener('resize',()=>{if(active) resize(active.plot)});
  window.addEventListener('keydown',event=>{if(event.key==='Escape') close()});
  host.ownerDocument.addEventListener('fullscreenchange',()=>{if(!host.ownerDocument.fullscreenElement) close()});
  window.addEventListener('pagehide',close);
})();
