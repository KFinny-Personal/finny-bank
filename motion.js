// In-tab navigation only. Checking, receipts and touch-driven pops have their
// own transitions. Keep the tab bar outside both moving surfaces.
const menuMotion = (() => {
  let finish;
  function stop() {
    if (finish) finish();
  }
  function run(app, outgoing, scroll, from, to, back, reduced) {
    stop();
    const child = back ? from : to;
    const parent = back ? to : from;
    if (!/^(?:info\d+|support\d+|explore\d+|infoCredit|settings)$/.test(child) ||
        !/^(?:menu|explore|settings|info\d+)$/.test(parent) ||
        reduced || matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !outgoing?.animate) return;

    const incoming = app.querySelector("main");
    incoming.classList.remove("forward", "backward");
    const layer = document.createElement("div");
    layer.className = outgoing.className;
    layer.classList.remove("forward", "backward", "fade");
    layer.inert = true;
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = "position:absolute;inset:0;overflow:hidden;pointer-events:none";
    layer.append(...outgoing.childNodes);
    // Both transformed pages create stacking contexts. Paint the child last.
    if (back) incoming.after(layer);
    else incoming.before(layer);
    layer.scrollTop = scroll;

    const timing = {
      duration: back ? 433 : 340,
      easing: back ? "cubic-bezier(.271,1,.298,.962)" : "cubic-bezier(.2,.73,.26,1)",
      fill: "both"
    };
    // Reverse the endpoints, keeping the same fast release on the return.
    const travel = (node, start, end, front) => {
      const points = [start, end].map(x => ({
        transform: "translate3d(" + x + "%,0,0)",
        ...(front ? { boxShadow: "-6px 0 23px #0002" } : {})
      }));
      return node.animate(back ? points.reverse() : points, timing);
    };
    const rear = travel(back ? incoming : layer, 0, -25, false);
    const front = travel(back ? layer : incoming, 100, 0, true);
    const clear = () => {
      if (finish !== clear) return;
      finish = null;
      layer.remove();
      rear.cancel();
      front.cancel();
    };
    finish = clear;
    Promise.all([rear.finished, front.finished]).then(clear, clear);
  }
  return { run, stop };
})();
