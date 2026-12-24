// The poster window's side of MCP Apps, protocol 2026-01-26. It only talks to the assistant that opened it.
export function connectHost({name, version, onresult}) {
  const waiting = new Map();
  let next = 0;
  const post = message => window.parent.postMessage({jsonrpc:"2.0", ...message}, "*");
  function request(method, params, timeout = 60000) {
    const id = ++next;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { waiting.delete(id); reject(Error("No reply to "+method)); }, timeout);
      waiting.set(id, message => {
        clearTimeout(timer);
        waiting.delete(id);
        if (message.error) reject(Error(message.error.message));
        else resolve(message.result);
      });
      post({id, method, params});
    });
  }
  window.addEventListener("message", ({source, data}) => {
    if (source !== window.parent || data?.jsonrpc !== "2.0") return;
    if (data.method === undefined) waiting.get(data.id)?.(data);
    else if (data.method === "ui/notifications/tool-result") onresult(data.params ?? {});
    else if (data.id !== undefined) {
      const known = ["ping","ui/resource-teardown"].includes(data.method);
      post({id:data.id, ...(known ? {result:{}} : {error:{code:-32601, message:"Method not found"}})});
    }
  });

  // Tell the assistant how tall the posters are so nothing gets cut off.
  let queued = false, last = "";
  function measure() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const root = document.documentElement, before = root.style.height;
      root.style.height = "max-content";
      const height = Math.ceil(root.getBoundingClientRect().height);
      root.style.height = before;
      const width = Math.ceil(window.innerWidth);
      if (last === width+"x"+height) return;
      last = width+"x"+height;
      post({method:"ui/notifications/size-changed", params:{width, height}});
    });
  }
  const ready = request("ui/initialize", {appInfo:{name, version}, appCapabilities:{}, protocolVersion:"2026-01-26"}).then(() => {
    post({method:"ui/notifications/initialized"});
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.documentElement);
    observer.observe(document.body);
  });
  return {
    ready,
    download: contents => request("ui/download-file", {contents}, 8000),
    updateContext: params => request("ui/update-model-context", params)
  };
}
