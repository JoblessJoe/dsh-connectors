// dsh-connectors client bundle (esbuild CJS + __ModuleLoader__ banner). Do not edit.
window.__ModuleLoader__.load({id:"dsh-connectors",factory:Pt=>{
var module={exports:{}},exports=module.exports,require=Pt;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/client/register.tsx
var import_dsh_client_ui_primitives7 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/components/Manager.tsx
var import_react7 = require("react");
var import_dsh_client_ui_primitives6 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/connector-store.ts
var import_react = require("react");

// src/client/api.ts
var ROUTE = "/api/dsh-connectors";
async function api(body) {
  const res = await fetch(ROUTE, body === void 0 ? { headers: { accept: "application/json" } } : { method: "POST", headers: { accept: "application/json", "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
  if (!data.ok) throw new Error(data.error || "Request failed");
  return data;
}

// src/client/sign-ins.ts
var signIns = /* @__PURE__ */ new Map();

// src/client/connector-store.ts
var store = {
  rows: null,
  error: "",
  listeners: /* @__PURE__ */ new Set(),
  timer: void 0,
  emit() {
    for (const l of this.listeners) l();
  },
  async refresh() {
    try {
      const data = await api();
      this.rows = data.servers;
      this.error = "";
      for (const r of data.servers) {
        const local = signIns.get(r.spec.id);
        if ((local == null ? void 0 : local.url) && !r.status.signingIn) signIns.delete(r.spec.id);
      }
    } catch (e) {
      this.error = e.message;
    }
    this.emit();
  },
  subscribe(l) {
    this.listeners.add(l);
    if (!this.timer) {
      void this.refresh();
      this.timer = setInterval(() => {
        if (!document.hidden) void this.refresh();
      }, 2e3);
    }
    return () => {
      this.listeners.delete(l);
      if (!this.listeners.size) {
        clearInterval(this.timer);
        this.timer = void 0;
      }
    };
  }
};
function useStore() {
  const [, force] = (0, import_react.useState)(0);
  (0, import_react.useEffect)(() => store.subscribe(() => force((n) => n + 1)), []);
  return store;
}

// src/client/components/ConnectorItem.tsx
var import_react3 = require("react");
var import_dsh_client_ui_primitives3 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/start-sign-in.ts
async function startSignIn(id, loopback = false) {
  const tab = window.open("", "_blank");
  signIns.set(id, { loopback });
  store.emit();
  try {
    const res = await api({ op: "login", id, origin: window.location.origin, loopback });
    const url = res.url;
    if (!url) {
      tab == null ? void 0 : tab.close();
      signIns.delete(id);
    } else {
      signIns.set(id, { url, loopback: res.loopback });
      if (tab) {
        tab.opener = null;
        tab.location.href = url;
      }
    }
  } catch (e) {
    tab == null ? void 0 : tab.close();
    signIns.set(id, { error: e.message });
  }
  void store.refresh();
}

// src/client/state-labels.ts
var STATE = {
  connected: { text: "Connected", tone: "success" },
  connecting: { text: "Connecting", tone: "info" },
  retrying: { text: "Reconnecting", tone: "warning" },
  "needs-login": { text: "Sign-in needed", tone: "warning" },
  error: { text: "Error", tone: "danger" },
  off: { text: "Off", tone: "neutral" }
};

// src/client/components/SignInCallout.tsx
var import_react2 = require("react");
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
var import_jsx_runtime = require("react/jsx-runtime");
function SignInCallout({ id }) {
  var _a;
  const info = (_a = signIns.get(id)) != null ? _a : {};
  const [text, setText] = (0, import_react2.useState)("");
  const [err, setErr] = (0, import_react2.useState)("");
  const finish = async () => {
    try {
      await api({ op: "finish", text });
      signIns.delete(id);
      void store.refresh();
    } catch (e) {
      setErr(e.message);
    }
  };
  const cancel = async () => {
    signIns.delete(id);
    store.emit();
    await api({ op: "cancel", id }).catch(() => {
    });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcx-callout", children: [
    info.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcx-err", children: info.error }) : !info.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: "Starting sign-in\u2026" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      !info.loopback ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        "Finish signing in on the page that just opened. This updates by itself. No tab? ",
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", { href: info.url, target: "_blank", rel: "noreferrer", children: "Open it here" }),
        "."
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          "Sign in on the page that just opened (",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", { href: info.url, target: "_blank", rel: "noreferrer", children: "open it here" }),
          "). If dsh runs on this computer, this finishes by itself. Otherwise the page ends on an error at ",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "127.0.0.1" }),
          "; that's expected. Copy its full address and paste it here."
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcx-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.Input, { className: "dcx-grow", value: text, placeholder: "http://127.0.0.1:\u2026/callback?code=\u2026", onChange: (e) => {
            setText(e.target.value);
            setErr("");
          } }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.Button, { variant: "primary", size: "sm", disabled: !text.includes("code="), onClick: finish, children: "Finish" })
        ] })
      ] }),
      err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcx-err", children: err })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcx-row dcx-wrap", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.Button, { variant: "ghost", size: "sm", onClick: cancel, children: "Cancel sign-in" }),
      !info.loopback && info.url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dcx-link", title: "For providers that refuse to send you back to this address", onClick: () => startSignIn(id, true), children: "Provider shows a redirect error? Try the paste method" })
    ] })
  ] });
}

// src/client/components/ToolList.tsx
var import_dsh_client_ui_primitives2 = require("@deepseek-ai/dsh-client-ui-primitives");
var import_jsx_runtime2 = require("react/jsx-runtime");
function ToolList({ tools, onToggle }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcx-tools", children: tools.map((t) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcx-tool", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives2.Checkbox, { checked: t.enabled, label: t.title || t.name, onChange: (next) => onToggle(t, next) }),
    t.description && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: t.description.length > 220 ? t.description.slice(0, 220) + "\u2026" : t.description })
  ] }, t.name)) });
}

// src/client/components/ConnectorItem.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
function statusDetail(status, stateText) {
  if (status.state === "connected") return `${status.tools.filter((t) => t.enabled).length} of ${status.tools.length} tools on`;
  if (status.state === "retrying") {
    const retryIn = status.retryAt ? Math.max(0, Math.round((status.retryAt - Date.now()) / 1e3)) : 0;
    return `Next try in ${retryIn}s \xB7 ${status.message}`;
  }
  return status.message && status.message !== stateText ? status.message : "";
}
function ConnectorItem({ row, onEdit }) {
  var _a;
  const { spec, status } = row;
  const [showTools, setShowTools] = (0, import_react3.useState)(false);
  const [msg, setMsg] = (0, import_react3.useState)("");
  const act = async (body) => {
    setMsg("");
    try {
      await api(body);
    } catch (e) {
      setMsg(e.message);
    }
    void store.refresh();
  };
  const oauth = spec.transport === "http" && spec.auth === "oauth";
  const where = spec.transport === "stdio" ? [spec.command, ...(_a = spec.args) != null ? _a : []].join(" ") : spec.url;
  const signingIn = signIns.has(spec.id);
  const st = STATE[status.state];
  const detail = statusDetail(status, st.text);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dcx-item", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dcx-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dcx-ico", children: spec.transport === "stdio" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.IconCodeOutlineRegular, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.IconGlobeOutlineRegular, { size: 16 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dcx-grow", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dcx-name", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: spec.label }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.Tag, { tone: st.tone, children: st.text })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dcx-meta", title: where, children: where })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.Switch, { checked: spec.enabled, label: `Turn ${spec.label} ${spec.enabled ? "off" : "on"}`, onChange: (next) => act({ op: "enable", id: spec.id, enabled: next }) })
    ] }),
    detail && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dcx-msg" + (status.state === "error" || status.state === "retrying" ? " dcx-err" : ""), style: { paddingLeft: 42 }, children: detail }),
    signingIn && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(SignInCallout, { id: spec.id }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dcx-row dcx-wrap", style: { paddingLeft: 42 }, children: [
      oauth && spec.enabled && !signingIn && (status.state === "needs-login" || !row.secrets.signedIn) && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.Button, { variant: "primary", size: "sm", onClick: () => startSignIn(spec.id), children: "Sign in" }),
      status.tools.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.Button, { variant: "outline", size: "sm", icon: showTools ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.IconChevronDownOutlineRegular, { size: 14 }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.IconChevronRightOutlineRegular, { size: 14 }), onClick: () => setShowTools(!showTools), children: "Tools" }),
      spec.enabled && status.state !== "needs-login" && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.Button, { variant: "ghost", size: "sm", icon: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.IconRefreshOutlineRegular, { size: 14 }), onClick: () => act({ op: "reconnect", id: spec.id }), children: "Reconnect" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.Button, { variant: "ghost", size: "sm", icon: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.IconEditOutlineRegular, { size: 14 }), onClick: onEdit, children: "Edit" }),
      oauth && row.secrets.signedIn && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.Button, { variant: "ghost", size: "sm", onClick: () => act({ op: "logout", id: spec.id }), children: "Sign out" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.Button, { variant: "ghost", size: "sm", icon: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives3.IconTrashOutlineRegular, { size: 14 }), onClick: () => {
        if (confirm(`Remove ${spec.label}? Its saved sign-in is deleted too.`)) void act({ op: "remove", id: spec.id });
      }, children: "Remove" })
    ] }),
    msg && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dcx-msg dcx-err", style: { paddingLeft: 42 }, children: msg }),
    showTools && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ToolList, { tools: status.tools, onToggle: (t, next) => act({ op: "tool", id: spec.id, tool: t.name, enabled: next }) })
  ] });
}

// src/client/components/EditorDialog.tsx
var import_react5 = require("react");
var import_dsh_client_ui_primitives4 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/text-utils.ts
var lines = (text) => text.split("\n").map((l) => l.trim()).filter(Boolean);
var dictFrom = (text, sep) => Object.fromEntries(lines(text).map((l) => {
  const m = l.match(sep);
  return m ? [l.slice(0, m.index).trim(), l.slice(m.index + m[0].length).trim()] : [l, ""];
}));
var dictText = (d, sep) => Object.entries(d != null ? d : {}).map(([k, v]) => `${k}${sep}${v}`).join("\n");
var slug = (v) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^[^a-z]+|-+$/g, "").slice(0, 32).replace(/-+$/, "");

// src/client/build-spec.ts
function buildSpec(s, f) {
  const spec = { ...s, id: f.id, label: f.label || f.id, transport: f.transport, enabled: s.enabled !== false };
  if (f.timeout) spec.timeoutMs = Number(f.timeout) * 1e3;
  else delete spec.timeoutMs;
  if (f.transport === "http") {
    Object.assign(spec, { url: f.url, auth: f.authMode, headers: dictFrom(f.headers, /:\s*/), scope: f.scope, clientId: f.clientId });
    delete spec.command;
    delete spec.args;
    delete spec.cwd;
    delete spec.env;
  } else {
    Object.assign(spec, { command: f.command, args: lines(f.args), cwd: f.cwd, env: dictFrom(f.env, /=/) });
    delete spec.url;
    delete spec.auth;
    delete spec.headers;
    delete spec.scope;
    delete spec.clientId;
  }
  return spec;
}

// src/client/editor-form.ts
var import_react4 = require("react");
function useEditorForm(row) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k;
  const s = (_a = row == null ? void 0 : row.spec) != null ? _a : {};
  const [label, setLabel] = (0, import_react4.useState)((_b = s.label) != null ? _b : "");
  const [id, setId] = (0, import_react4.useState)((_c = s.id) != null ? _c : "");
  const [idTouched, setIdTouched] = (0, import_react4.useState)(!!row);
  const [transport, setTransport] = (0, import_react4.useState)((_d = s.transport) != null ? _d : "http");
  const [url, setUrl] = (0, import_react4.useState)((_e = s.url) != null ? _e : "");
  const [authMode, setAuthMode] = (0, import_react4.useState)((_f = s.auth) != null ? _f : "oauth");
  const [bearer, setBearer] = (0, import_react4.useState)("");
  const [headers, setHeaders] = (0, import_react4.useState)(dictText(s.headers, ": "));
  const [scope, setScope] = (0, import_react4.useState)((_g = s.scope) != null ? _g : "");
  const [clientId, setClientId] = (0, import_react4.useState)((_h = s.clientId) != null ? _h : "");
  const [clientSecret, setClientSecret] = (0, import_react4.useState)("");
  const [command, setCommand] = (0, import_react4.useState)((_i = s.command) != null ? _i : "");
  const [args, setArgs] = (0, import_react4.useState)(((_j = s.args) != null ? _j : []).join("\n"));
  const [cwd, setCwd] = (0, import_react4.useState)((_k = s.cwd) != null ? _k : "");
  const [env, setEnv] = (0, import_react4.useState)(dictText(s.env, "="));
  const [timeout, setTimeoutS] = (0, import_react4.useState)(s.timeoutMs ? String(s.timeoutMs / 1e3) : "");
  const [more, setMore] = (0, import_react4.useState)(!!(s.headers || s.scope || s.clientId || s.timeoutMs || s.cwd || s.env));
  return {
    label,
    setLabel,
    id,
    setId,
    idTouched,
    setIdTouched,
    transport,
    setTransport,
    url,
    setUrl,
    authMode,
    setAuthMode,
    bearer,
    setBearer,
    headers,
    setHeaders,
    scope,
    setScope,
    clientId,
    setClientId,
    clientSecret,
    setClientSecret,
    command,
    setCommand,
    args,
    setArgs,
    cwd,
    setCwd,
    env,
    setEnv,
    timeout,
    setTimeoutS,
    more,
    setMore
  };
}

// src/client/components/Field.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
function Field({ label, children }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: "dcx-field", children: [
    label,
    children
  ] });
}

// src/client/components/AdvancedFields.tsx
var import_jsx_runtime5 = require("react/jsx-runtime");
function AdvancedFields({ form: f, row }) {
  const timeout = /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Field, { label: "Timeout per call (seconds)", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { value: f.timeout, inputMode: "numeric", placeholder: "120", onChange: (e) => f.setTimeoutS(e.target.value) }) });
  if (f.transport === "http") {
    return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "dcx-grid", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Field, { label: "Extra headers (Name: value)", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("textarea", { value: f.headers, onChange: (e) => f.setHeaders(e.target.value) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "dcx-form", style: { minWidth: 0, gap: 12 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Field, { label: "OAuth scope", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { value: f.scope, placeholder: "Server default", onChange: (e) => f.setScope(e.target.value) }) }),
        timeout
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Field, { label: "OAuth client id (optional)", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { value: f.clientId, onChange: (e) => f.setClientId(e.target.value) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Field, { label: "OAuth client secret", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "password", autoComplete: "off", value: f.clientSecret, placeholder: (row == null ? void 0 : row.secrets.clientSecret) ? "Saved. Leave empty to keep it." : "", onChange: (e) => f.setClientSecret(e.target.value) }) })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "dcx-grid", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Field, { label: "Environment (KEY=value)", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("textarea", { value: f.env, onChange: (e) => f.setEnv(e.target.value) }) }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "dcx-form", style: { minWidth: 0, gap: 12 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Field, { label: "Working folder", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { value: f.cwd, onChange: (e) => f.setCwd(e.target.value) }) }),
      timeout
    ] })
  ] });
}

// src/client/components/ConnectionFields.tsx
var import_jsx_runtime6 = require("react/jsx-runtime");
function ConnectionFields({ form: f, row }) {
  if (f.transport === "http") {
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Field, { label: "Server URL", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { value: f.url, placeholder: "https://example.com/mcp", onChange: (e) => f.setUrl(e.target.value) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Field, { label: "Authentication", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("select", { value: f.authMode, onChange: (e) => f.setAuthMode(e.target.value), children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: "oauth", children: "Sign in (OAuth) \u2014 most hosted connectors" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: "bearer", children: "Token / API key" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: "none", children: "None" })
      ] }) }),
      f.authMode === "bearer" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Field, { label: "Token", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { type: "password", autoComplete: "off", value: f.bearer, placeholder: (row == null ? void 0 : row.secrets.bearer) ? "Saved. Leave empty to keep it." : "Paste the token", onChange: (e) => f.setBearer(e.target.value) }) })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Field, { label: "Command", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { value: f.command, placeholder: "npx, uvx, docker or a full path", onChange: (e) => f.setCommand(e.target.value) }) }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Field, { label: "Arguments, one per line", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("textarea", { value: f.args, placeholder: "-y\n@modelcontextprotocol/server-filesystem\n/home/me/notes", onChange: (e) => f.setArgs(e.target.value) }) })
  ] });
}

// src/client/components/EditorDialog.tsx
var import_jsx_runtime7 = require("react/jsx-runtime");
function EditorDialog({ row, onClose }) {
  var _a;
  const s = (_a = row == null ? void 0 : row.spec) != null ? _a : {};
  const f = useEditorForm(row);
  const [busy, setBusy] = (0, import_react5.useState)(false);
  const [error, setError] = (0, import_react5.useState)("");
  const save = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await api({ op: row ? "edit" : "add", spec: buildSpec(s, f), bearer: f.bearer, clientSecret: f.clientSecret });
      if (!row && f.transport === "http" && f.authMode === "oauth") void startSignIn(res.id);
      void store.refresh();
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const footer = /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "dcx-row", style: { justifyContent: "flex-end" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_dsh_client_ui_primitives4.Button, { variant: "ghost", onClick: onClose, children: "Cancel" }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_dsh_client_ui_primitives4.Button, { variant: "primary", disabled: busy || !f.id || (f.transport === "http" ? !f.url : !f.command), onClick: save, children: row ? "Save" : "Add connector" })
  ] });
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
    import_dsh_client_ui_primitives4.Modal,
    {
      open: true,
      className: "dcx-dialog",
      onClose,
      title: row ? `Edit ${s.label}` : "Add connector",
      closeLabel: "Close",
      description: row ? void 0 : "Any MCP server: a hosted one you sign in to, or a program on this machine.",
      footer,
      children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "dcx-form", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          import_dsh_client_ui_primitives4.SegmentedControl,
          {
            id: "dcx-transport",
            label: "Connector type",
            value: f.transport,
            onChange: f.setTransport,
            options: [{ value: "http", label: "Remote URL" }, { value: "stdio", label: "Local command" }]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "dcx-grid", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Field, { label: "Name", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { value: f.label, placeholder: "e.g. Linear", autoFocus: true, onChange: (e) => {
            f.setLabel(e.target.value);
            if (!f.idTouched) f.setId(slug(e.target.value));
          } }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Field, { label: "Id (tools appear as mcp__id__\u2026)", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { value: f.id, disabled: !!row, onChange: (e) => {
            f.setIdTouched(true);
            f.setId(e.target.value);
          } }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(ConnectionFields, { form: f, row }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "dcx-link", onClick: () => f.setMore(!f.more), children: [
          f.more ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_dsh_client_ui_primitives4.IconChevronDownOutlineRegular, { size: 14 }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_dsh_client_ui_primitives4.IconChevronRightOutlineRegular, { size: 14 }),
          " Advanced"
        ] }),
        f.more && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(AdvancedFields, { form: f, row }),
        error && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "dcx-msg dcx-err", children: error })
      ] })
    }
  );
}

// src/client/components/ImportDialog.tsx
var import_react6 = require("react");
var import_dsh_client_ui_primitives5 = require("@deepseek-ai/dsh-client-ui-primitives");
var import_jsx_runtime8 = require("react/jsx-runtime");
function ImportDialog({ onClose }) {
  const [text, setText] = (0, import_react6.useState)("");
  const [msg, setMsg] = (0, import_react6.useState)("");
  const [err, setErr] = (0, import_react6.useState)(false);
  const run = async () => {
    try {
      const r = await api({ op: "import", text });
      setErr(false);
      setMsg(`Added ${r.added.join(", ") || "nothing"}.`);
      void store.refresh();
      setTimeout(onClose, 900);
    } catch (e) {
      setErr(true);
      setMsg(e.message);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
    import_dsh_client_ui_primitives5.Modal,
    {
      open: true,
      className: "dcx-dialog",
      onClose,
      title: "Import connectors",
      closeLabel: "Close",
      description: "Paste an mcpServers block from Claude Desktop, Cursor, VS Code or a server's README. Tokens in an Authorization header go to dsh's credential store.",
      footer: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "dcx-row", style: { justifyContent: "flex-end" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_dsh_client_ui_primitives5.Button, { variant: "ghost", onClick: onClose, children: "Cancel" }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_dsh_client_ui_primitives5.Button, { variant: "primary", disabled: !text.trim(), onClick: run, children: "Import" })
      ] }),
      children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "dcx-form", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Field, { label: "JSON", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          "textarea",
          {
            style: { minHeight: 180 },
            autoFocus: true,
            value: text,
            onChange: (e) => setText(e.target.value),
            placeholder: '{\n  "mcpServers": {\n    "linear": { "url": "https://mcp.linear.app/mcp" },\n    "files": { "command": "npx", "args": ["-y", "@modelcontextprotocol/server-filesystem", "/tmp"] }\n  }\n}'
          }
        ) }),
        msg && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "dcx-msg" + (err ? " dcx-err" : ""), children: msg })
      ] })
    }
  );
}

// src/client/components/Manager.tsx
var import_jsx_runtime9 = require("react/jsx-runtime");
function Manager() {
  var _a;
  const s = useStore();
  const [dialog, setDialog] = (0, import_react7.useState)(null);
  const rows = s.rows;
  const editing = dialog && typeof dialog === "object" ? rows == null ? void 0 : rows.find((r) => r.spec.id === dialog.edit) : void 0;
  const close = (0, import_react7.useCallback)(() => setDialog(null), []);
  const connected = (_a = rows == null ? void 0 : rows.filter((r) => r.status.state === "connected").length) != null ? _a : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "dcx", children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "dcx-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("h2", { className: "dcx-title", children: "Connectors" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("p", { className: "dcx-sub", children: [
          "Give your agents tools from any MCP server. Changes apply right away.",
          rows && rows.length > 0 && ` ${connected} of ${rows.length} connected.`
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "dcx-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_dsh_client_ui_primitives6.Button, { variant: "outline", onClick: () => setDialog("import"), children: "Import" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_dsh_client_ui_primitives6.Button, { variant: "primary", icon: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_dsh_client_ui_primitives6.IconPlusOutlineRegular, { size: 16 }), onClick: () => setDialog("add"), children: "Add connector" })
      ] })
    ] }),
    s.error && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "dcx-msg dcx-err", children: s.error }),
    rows === null ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "dcx-empty", children: "Loading\u2026" }) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "dcx-list", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "dcx-empty", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "dcx-ico", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_dsh_client_ui_primitives6.IconLinkOutlineRegular, { size: 18 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { children: [
        "No connectors yet.",
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("br", {}),
        "Add a server, or import your Claude Desktop config."
      ] })
    ] }) }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "dcx-list", children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(ConnectorItem, { row: r, onEdit: () => setDialog({ edit: r.spec.id }) }, r.spec.id)) }),
    dialog === "add" && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(EditorDialog, { onClose: close }),
    dialog === "import" && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(ImportDialog, { onClose: close }),
    editing && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(EditorDialog, { row: editing, onClose: close })
  ] });
}

// src/client/components/ConnectorsPanel.tsx
var import_jsx_runtime10 = require("react/jsx-runtime");
function ConnectorsPanel() {
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "dcx-page", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Manager, {}) });
}

// src/client/styles.ts
var CSS = `
.dcx{box-sizing:border-box;width:100%;max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:16px;color:var(--dsw-alias-label-primary);font-size:14px}
.dcx-page{height:100%;overflow:auto;padding:28px 24px 48px;box-sizing:border-box}
@media (max-width:640px){.dcx-page{padding:16px 12px 40px}}
.dcx-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap}
.dcx-title{font-size:20px;font-weight:600;margin:0;line-height:1.3}
.dcx-sub{color:var(--dsw-alias-label-caption);font-size:13px;margin:4px 0 0;line-height:1.5}
.dcx-actions{display:flex;gap:8px;flex-wrap:wrap}
.dcx-list{display:flex;flex-direction:column;background:var(--dsw-alias-settings-card-fill);border:1px solid var(--dsw-alias-settings-card-stroke);border-radius:var(--dsw-radius-xl,12px);overflow:hidden}
.dcx-item{display:flex;flex-direction:column;gap:10px;padding:14px 16px;border-top:1px solid var(--dsw-alias-border-l4)}
.dcx-item:first-child{border-top:0}
.dcx-row{display:flex;gap:10px;align-items:center;min-width:0}
.dcx-wrap{flex-wrap:wrap}
.dcx-grow{flex:1;min-width:0}
.dcx-ico{width:32px;height:32px;border-radius:8px;flex:none;display:flex;align-items:center;justify-content:center;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}
.dcx-name{font-weight:600;display:flex;align-items:center;gap:8px;min-width:0}
.dcx-name span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dcx-meta{color:var(--dsw-alias-label-caption);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px}
.dcx-msg{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5;white-space:pre-wrap;word-break:break-word}
.dcx-err{color:var(--dsw-alias-state-error-primary)}
.dcx-link{border:0;background:none;padding:0;font:inherit;font-size:12px;color:var(--dsw-alias-label-secondary);cursor:pointer;display:inline-flex;align-items:center;gap:4px}
.dcx-link:hover{color:var(--dsw-alias-label-primary)}
.dcx-tools{display:flex;flex-direction:column;gap:2px;padding:4px 0 0 42px;max-height:340px;overflow:auto}
.dcx-tool{display:flex;flex-direction:column;gap:1px;padding:4px 0}
.dcx-tool small{color:var(--dsw-alias-label-caption);font-size:12px;line-height:1.4;padding-left:26px}
.dcx-callout{margin-left:42px;border:1px solid var(--dsw-alias-border-l3);border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:10px;font-size:13px;line-height:1.5;background:var(--dsw-alias-bg-base)}
.dcx-callout ol{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px}
.dcx-callout a{color:inherit;text-decoration:underline}
.dcx-empty{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:40px 16px;color:var(--dsw-alias-label-caption);font-size:13px}
.dcx-form{display:flex;flex-direction:column;gap:14px;min-width:0}
.dcx-dialog{width:min(580px,calc(100vw - 32px))!important;max-width:none!important}
.dcx-dialog *{box-sizing:border-box}
.dcx-field{display:flex;flex-direction:column;gap:6px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.dcx-field > input,.dcx-field > textarea,.dcx-field > select{font:inherit;font-size:13px;color:var(--dsw-alias-label-primary);background:transparent;border:1px solid var(--dsw-alias-border-l3);border-radius:8px;padding:7px 10px;min-width:0;outline:none}
.dcx-field > input:focus,.dcx-field > textarea:focus,.dcx-field > select:focus{border-color:var(--dsw-alias-border-l1,var(--dsw-alias-label-tertiary))}
.dcx-field > textarea{font-family:var(--ds-font-family-code,ui-monospace,monospace);font-size:12px;min-height:72px;resize:vertical}
.dcx-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media (max-width:640px){.dcx-grid{grid-template-columns:1fr}.dcx-tools,.dcx-callout{padding-left:0;margin-left:0}}
`;
function ensureStyles() {
  if (document.getElementById("dsh-connectors-css")) return;
  const style = document.createElement("style");
  style.id = "dsh-connectors-css";
  style.textContent = CSS;
  document.head.appendChild(style);
}

// src/client/register.tsx
var import_jsx_runtime11 = require("react/jsx-runtime");
var PANEL_ID = "dsh-connectors";
function ConnectorsNavIcon({ size }) {
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(import_dsh_client_ui_primitives7.IconLinkOutlineRegular, { size });
}
var en = { nav: "Connectors" };
var zh = { nav: "\u8FDE\u63A5\u5668" };
function registerConnectorsUi(ctx) {
  ensureStyles();
  const t = ctx.locale.bind("connectors");
  ctx.effect(() => {
    ctx.locale.register("connectors", { en, zh });
  }, "dsh-connectors: locales");
  ctx.effect(() => ctx.slots.inject("sidebar.panellist", () => ctx.slots.register(
    { name: "sidebar.panellist", id: PANEL_ID, order: 21, label: () => t("nav"), locale: "connectors" },
    ConnectorsNavIcon
  )), "dsh-connectors: sidebar");
  ctx.effect(() => ctx.slots.inject("main", () => ctx.slots.register(
    { name: "main", key: PANEL_ID, locale: "connectors" },
    ConnectorsPanel
  )), "dsh-connectors: panel");
  ctx.effect(() => ctx.slots.inject("settings.section", () => ctx.slots.register(
    { name: "settings.section", id: "dsh-connectors", order: 25, label: () => t("nav"), locale: "connectors" },
    Manager
  )), "dsh-connectors: settings");
}

// node_modules/dsh-update-kit/src/api.js
function createApi(getManager, newId = () => globalThis.crypto.randomUUID()) {
  return {
    /** Newest stable update for `name`: { installed, registry, target, blocked } or null when none/not updatable. */
    async latest(name) {
      var _a;
      const manager = getManager();
      if (!manager) return null;
      const answer = await manager.listVersions(name, {});
      if (!answer.ok || answer.value.status !== "listed") return null;
      const { installed, registry, versions } = answer.value;
      const stable = versions.filter((v) => !v.prerelease && v.bundle && !v.deprecated);
      if (stable.length === 0) return null;
      const usable = stable.find((v) => !v.incompatible);
      return { installed, registry, target: (_a = usable == null ? void 0 : usable.version) != null ? _a : null, newest: stable[0].version, blocked: usable === void 0 };
    },
    /** Install `version` over the installed copy. Resolves { ok, restart, message }; never throws. */
    async update(name, version, registry) {
      var _a;
      const manager = getManager();
      if (!manager) return { ok: false, message: "dsh is not ready, reload and try again" };
      try {
        const answer = await manager.updateBundle(name, version, { registry, requestId: newId() });
        if (!answer.ok) return { ok: false, message: answer.error.message };
        const { step, result } = answer.value;
        const failed = result.application === "failed" || result.application === "cancelled";
        if (step !== "install" || failed) return { ok: false, message: `Update ${(_a = result.application) != null ? _a : "failed"} (${step})` };
        return { ok: true, restart: result.application === "restart-required" };
      } catch (e) {
        return { ok: false, message: `Update failed (${e.message})` };
      }
    }
  };
}

// node_modules/dsh-update-kit/src/css.js
var STYLE_ID = "dsk2-style";
var CSS2 = `
.dsk2-root { --dsk2-line: color-mix(in srgb, var(--dsw-alias-label-primary, #888) 12%, transparent);
  position: fixed; right: 16px; bottom: 16px; z-index: 9999;
  display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.dsk2-pill { display: inline-flex; align-items: center; gap: 8px; padding: 7px 12px 7px 10px; border-radius: 999px; font: inherit; font-size: 12.5px; font-weight: 550;
  color: var(--dsw-alias-label-primary, #111); background: var(--dsw-alias-bg-base, #fff); border: 1px solid var(--dsk2-line); cursor: pointer;
  box-shadow: 0 6px 20px rgba(0,0,0,.16); transition: background 120ms ease; }
.dsk2-pill:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12)); }
.dsk2-pill:focus-visible { outline: 2px solid var(--dsw-alias-label-secondary, #666); outline-offset: 2px; }
.dsk2-card { box-sizing: border-box; width: 348px; max-width: calc(100vw - 32px);
  max-height: min(60vh, 520px); overflow: auto; padding: 6px; border-radius: 16px; font: 13px/1.4 inherit; font-family: inherit;
  color: var(--dsw-alias-label-primary, #111); background: var(--dsw-alias-bg-base, #fff);
  border: 1px solid var(--dsk2-line); box-shadow: 0 12px 40px rgba(0,0,0,.22), 0 2px 8px rgba(0,0,0,.08);
  }
.dsk2-enter { animation: dsk2-in 220ms cubic-bezier(.2,.8,.2,1); }
@keyframes dsk2-in { from { opacity: 0; transform: translateY(8px) scale(.98); } }
@media (prefers-reduced-motion: reduce) { .dsk2-enter, .dsk2-spin, .dsk2-bar::after { animation: none !important; } }
.dsk2-head { display: flex; align-items: center; gap: 8px; padding: 8px 10px 6px; font-weight: 600; font-size: 13px; }
.dsk2-head svg { flex: none; color: var(--dsw-alias-label-secondary, #666); }
.dsk2-count { margin-left: auto; min-width: 18px; padding: 0 6px; border-radius: 9px; text-align: center; font-size: 11.5px; font-weight: 600;
  background: var(--dsw-alias-bg-skeleton, rgba(127,127,127,.15)); color: var(--dsw-alias-label-secondary, #666); }
.dsk2-close { margin-left: 4px; padding: 4px 6px; }
.dsk2-summary { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 2px 10px 10px; min-height: 28px; }
.dsk2-summary .dsk2-note { white-space: normal; }
.dsk2-list { border-top: 1px solid var(--dsk2-line); }
.dsk2-foot { display: flex; justify-content: center; padding: 6px 0 2px; border-top: 1px solid var(--dsk2-line); }
.dsk2-row { display: flex; flex-direction: column; gap: 8px; padding: 10px; border-radius: 12px; }
.dsk2-row + .dsk2-row { border-top: 1px solid var(--dsk2-line); border-radius: 0; }
.dsk2-main { display: flex; align-items: center; gap: 10px; min-width: 0; }
.dsk2-icon { flex: none; display: inline-flex; color: var(--dsw-alias-label-secondary, #666); }
.dsk2-ok { color: var(--dsw-alias-state-success-primary, #1a9d55); }
.dsk2-warn { color: var(--dsw-alias-state-warning-primary, #c77d0a); }
.dsk2-err { color: var(--dsw-alias-state-error-primary, #d33); }
.dsk2-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.dsk2-name { font-weight: 550; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsk2-sub { font-size: 12px; color: var(--dsw-alias-label-caption, #888); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsk2-sub b { font-weight: 550; color: var(--dsw-alias-label-secondary, #666); font-variant-numeric: tabular-nums; }
.dsk2-actions { display: flex; justify-content: flex-end; gap: 6px; }
.dsk2-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 6px 12px; border-radius: 9px; border: 1px solid transparent;
  font: inherit; font-size: 12.5px; font-weight: 550; line-height: 1.2; cursor: pointer; white-space: nowrap;
  transition: background 120ms ease, opacity 120ms ease, color 120ms ease; }
.dsk2-btn:focus-visible { outline: 2px solid var(--dsw-alias-label-secondary, #666); outline-offset: 2px; }
.dsk2-btn:disabled { opacity: .4; cursor: default; }
.dsk2-primary { background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-label-primary, #111)); color: var(--dsw-alias-label-primary-inverted, var(--dsw-alias-bg-base, #fff)); }
.dsk2-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, var(--dsw-alias-label-primary, #111)); opacity: .88; }
.dsk2-ghost { background: transparent; color: var(--dsw-alias-label-secondary, #666); }
.dsk2-ghost:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12)); color: var(--dsw-alias-label-primary, #111); }
.dsk2-bar-actions { padding: 0 10px 8px; }
.dsk2-bar { position: relative; height: 3px; border-radius: 2px; overflow: hidden; background: var(--dsw-alias-bg-skeleton, rgba(127,127,127,.15)); }
.dsk2-bar::after { content: ''; position: absolute; inset: 0 auto 0 0; width: 38%; border-radius: 2px; background: var(--dsw-alias-label-primary, #111); opacity: .75;
  animation: dsk2-slide 1.1s ease-in-out infinite; }
@keyframes dsk2-slide { from { transform: translateX(-100%); } to { transform: translateX(270%); } }
.dsk2-spin { animation: dsk2-rot 900ms linear infinite; }
@keyframes dsk2-rot { to { transform: rotate(360deg); } }
.dsk2-note { font-size: 12px; color: var(--dsw-alias-label-secondary, #666); }
.dsk2-inline { position: static; width: 100%; max-width: 640px; max-height: none; box-shadow: none; animation: none; }
.dsk2-empty { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding: 14px 12px 12px; }
/* Blue dot on the Plugins icon (the panel glyph holding the plugin pinwheel). */
html[data-dsk2-updates] [class*="_panelGlyph"]:has(svg[data-icon^="dsw-icon-plugin-pinwheel"]) { position: relative; }
html[data-dsk2-updates] [class*="_panelGlyph"]:has(svg[data-icon^="dsw-icon-plugin-pinwheel"])::after {
  content: ''; position: absolute; top: -3px; right: -4px; width: 8px; height: 8px; border-radius: 50%; pointer-events: none;
  background: var(--dsw-alias-state-info-primary, #3b82f6); box-shadow: 0 0 0 2px var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base, #fff)); }
.dsk2-msg { font-size: 12px; color: var(--dsw-alias-state-error-primary, #d33); }
`;
function ensureCardStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const el2 = document.createElement("style");
  el2.id = STYLE_ID;
  el2.textContent = CSS2;
  document.head.appendChild(el2);
}

// node_modules/dsh-update-kit/src/icons.js
var NS = "http://www.w3.org/2000/svg";
var PATHS = {
  up: ["M12 19V5", "m5 12 7-7 7 7"],
  check: ["M20 6 9 17l-5-5"],
  spin: ["M21 12a9 9 0 1 1-6.2-8.55"],
  warn: ["M12 9v4", "M12 17h.01", "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"],
  restart: ["M21 12a9 9 0 1 1-2.64-6.36", "M21 3v6h-6"],
  clock: ["M12 6v6l4 2", "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"],
  chevron: ["m6 9 6 6 6-6"],
  error: ["M12 8v4", "M12 16h.01", "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"]
};
function icon(name, cls = "") {
  const s = document.createElementNS(NS, "svg");
  for (const [k, v] of Object.entries({ width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" })) s.setAttribute(k, v);
  if (cls) s.setAttribute("class", cls);
  for (const d of PATHS[name]) {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", d);
    s.append(p);
  }
  return s;
}

// node_modules/dsh-update-kit/src/card.js
var el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== void 0) e.textContent = text;
  return e;
};
var button = (label, onClick, kind = "ghost") => {
  const b = el("button", `dsk2-btn dsk2-${kind}`, label);
  b.type = "button";
  b.onclick = onClick;
  return b;
};
var sub = (...parts) => {
  const s = el("span", "dsk2-sub");
  for (const p of parts) s.append(typeof p === "string" ? p : Object.assign(el("b"), { textContent: p.b }));
  return s;
};
var count = (rows, ...phases) => [...rows.values()].filter((r) => phases.includes(r.phase)).length;
var plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
function describe(name, r, a) {
  const later = button("Later", () => a.dismiss(name));
  switch (r.phase) {
    case "queued":
      return { icon: ["clock", ""], sub: sub("Waiting \xB7 ", { b: r.to }) };
    case "running":
      return { icon: ["spin", "", "dsk2-spin"], sub: sub("Installing ", { b: r.to }, "\u2026"), bar: true };
    case "restarting":
      return { icon: ["spin", "", "dsk2-spin"], sub: sub("Restarting dsh\u2026"), bar: true };
    case "error":
      return { icon: ["error", "dsk2-err"], sub: sub(r.msg), foot: [later, button("Retry", () => a.update(name), "primary")] };
    case "done":
      return { icon: ["check", "dsk2-ok"], sub: sub("Updated to ", { b: r.from }) };
    case "restart":
      return { icon: ["restart", "dsk2-warn"], sub: sub("Updated to ", { b: r.from }, " \xB7 needs a restart") };
    default:
      if (r.blocked) return { icon: ["warn", "dsk2-warn"], sub: sub("Version ", { b: r.newest }, " needs a different dsh"), foot: [later] };
      return { icon: ["up", ""], sub: sub({ b: r.from }, " \u2192 ", { b: r.to }), action: button("Update", () => a.update(name), "ghost") };
  }
}
function buildRow(name, r, a) {
  var _a;
  const d = describe(name, r, a);
  const row = el("div", "dsk2-row");
  const main = el("div", "dsk2-main");
  const ic = el("span", `dsk2-icon ${(_a = d.icon[1]) != null ? _a : ""}`);
  ic.append(icon(d.icon[0], d.icon[2]));
  const title = el("span", "dsk2-name", name);
  title.title = name;
  const text = el("div", "dsk2-text");
  text.append(title, d.sub);
  main.append(ic, text);
  if (d.action) main.append(d.action);
  row.append(main);
  if (d.bar) row.append(el("div", "dsk2-bar"));
  if (d.foot) {
    const f = el("div", "dsk2-actions");
    f.append(...d.foot);
    row.append(f);
  }
  return row;
}
function pillState(rows) {
  const restart = count(rows, "restart"), busy = count(rows, "queued", "running"), failed = count(rows, "error");
  if (restart) return ["restart", "dsk2-warn", "Restart needed"];
  const finished = count(rows, "done", "restart", "error");
  if (busy) return ["spin", "", `Updating ${finished + 1} of ${finished + busy}\u2026`];
  if (failed) return ["error", "dsk2-err", `${plural(failed, "update")} failed`];
  const waiting = count(rows, "idle");
  return ["up", "", waiting ? `${plural(waiting, "update")} available` : "Plugins up to date"];
}
function overview(rows, a) {
  const idle = [...rows.values()].filter((r) => r.phase === "idle" && !r.blocked).length;
  const busy = count(rows, "queued", "running"), restart = count(rows, "restart"), done = count(rows, "done"), finished = count(rows, "done", "restart", "error");
  if (restart) return { text: `${plural(restart, "update")} installed \xB7 restart dsh to apply`, button: button("Restart now", a.restartNow, "primary") };
  if (busy) return { text: `Installing ${finished + 1} of ${finished + busy}\u2026` };
  if (idle >= 1) return { text: `${plural(idle, "plugin")} can be updated`, button: idle >= 2 ? button("Update all", a.updateAll, "primary") : null };
  if (done) return { text: `${plural(done, "update")} installed`, button: button("Reload", a.reload, "primary") };
  return { text: "" };
}
function buildPanel(rows, a, { collapse, enter }) {
  const o = overview(rows, a);
  const head = el("div", "dsk2-head");
  head.append(icon("up"), el("span", "", "Plugin updates"), el("span", "dsk2-count", String(rows.size)));
  if (collapse) {
    const close = button("", a.toggle, "ghost");
    close.classList.add("dsk2-close");
    close.setAttribute("aria-label", "Collapse");
    close.append(icon("chevron"));
    head.append(close);
  }
  const summary = el("div", "dsk2-summary");
  summary.append(el("span", "dsk2-note", o.text));
  if (o.button) summary.append(o.button);
  const list = el("div", "dsk2-list");
  list.append(...[...rows].map(([name, r]) => buildRow(name, r, a)));
  const panel = el("div", "dsk2-card");
  panel.append(head, summary, list);
  if (count(rows, "idle") >= 2 && !count(rows, "queued", "running")) {
    const foot = el("div", "dsk2-foot");
    foot.append(button("Hide for now", a.dismissAll));
    panel.append(foot);
  }
  return panel;
}
function createCard() {
  let host = null;
  let wasOpen = false;
  return {
    render({ rows, open, ...actions }) {
      if (rows.size === 0) {
        host == null ? void 0 : host.remove();
        host = null;
        return;
      }
      if (!host) {
        ensureCardStyles();
        host = el("div", "dsk2-root");
        host.setAttribute("role", "status");
        host.setAttribute("aria-live", "polite");
        host.dataset.dshUpdateKit = "";
        document.body.appendChild(host);
      }
      const [pillIcon, tone, label] = pillState(rows);
      const pill = el("button", `dsk2-pill ${tone}`);
      pill.type = "button";
      pill.setAttribute("aria-expanded", String(open));
      pill.onclick = actions.toggle;
      pill.append(icon(pillIcon, pillIcon === "spin" ? "dsk2-spin" : ""), el("span", "", label));
      if (!open) {
        wasOpen = false;
        return host.replaceChildren(pill);
      }
      const panel = buildPanel(rows, { ...actions }, { collapse: true });
      if (!wasOpen) panel.classList.add("dsk2-enter");
      wasOpen = true;
      host.replaceChildren(panel, pill);
    },
    destroy() {
      host == null ? void 0 : host.remove();
      host = null;
    }
  };
}
function createInlineView(container) {
  return {
    render({ rows, ...actions }) {
      ensureCardStyles();
      if (rows.size === 0) {
        const empty = el("div", "dsk2-card dsk2-inline dsk2-empty");
        empty.append(el("span", "dsk2-note", "All plugins are up to date."), button("Check for updates", actions.checkNow, "ghost"));
        return container.replaceChildren(empty);
      }
      const panel = buildPanel(rows, actions, { collapse: false });
      panel.classList.add("dsk2-inline");
      container.replaceChildren(panel);
    },
    destroy() {
      container.replaceChildren();
    }
  };
}

// node_modules/dsh-update-kit/src/constants.js
var GLOBAL_KEY = "__dshUpdateKit.v2";
var DISMISS_KEY = "dshUpdateKit.dismissed";
var FIRST_CHECK_MS = 3e3;
var CHECK_EVERY_MS = 15 * 6e4;
var CLICK_REFRESH_GAP_MS = 5e3;
var FOCUS_REFRESH_GAP_MS = 2 * 6e4;
var TAB_ID = "dsh-update-kit";

// node_modules/dsh-update-kit/src/dot.js
function createIndicator(doc = document) {
  return (on) => {
    if (on) ensureCardStyles();
    doc.documentElement.toggleAttribute("data-dsk2-updates", on);
  };
}

// node_modules/dsh-update-kit/src/dismissed.js
function createDismissed(storage = globalThis.localStorage) {
  const read = () => {
    try {
      return JSON.parse(storage.getItem(DISMISS_KEY) || "{}");
    } catch {
      return {};
    }
  };
  return {
    has: (name, version) => read()[name] === version,
    add: (name, version) => {
      try {
        storage.setItem(DISMISS_KEY, JSON.stringify({ ...read(), [name]: version }));
      } catch {
      }
    }
  };
}

// node_modules/dsh-update-kit/src/kit.js
function createKit({ api: api2, restart, dismissed, view, indicator = () => {
}, reload = () => location.reload() }) {
  const views = /* @__PURE__ */ new Set([view]);
  const names = /* @__PURE__ */ new Set();
  const rows = /* @__PURE__ */ new Map();
  let open = false;
  let timer = 0;
  let dead = false;
  let checking = false;
  const render = () => {
    if (dead) return;
    indicator([...rows.values()].some((r) => !r.blocked));
    const state = { rows, open, toggle, update, updateAll, dismiss, dismissAll, restartNow, reload, checkNow: check };
    const floating = views.size > 1 ? { ...state, rows: /* @__PURE__ */ new Map() } : state;
    let first = true;
    for (const v of views) {
      v.render(first ? floating : state);
      first = false;
    }
  };
  const schedule = (ms) => {
    if (!dead) {
      clearTimeout(timer);
      timer = setTimeout(check, ms);
    }
  };
  const toggle = () => {
    open = !open;
    render();
  };
  async function checkOne(name) {
    var _a;
    const row = rows.get(name);
    if (row && row.phase !== "idle") return;
    const found = await api2.latest(name).catch(() => null);
    if (!found) return rows.delete(name);
    const shown = (_a = found.target) != null ? _a : found.newest;
    if (dismissed.has(name, shown)) return rows.delete(name);
    rows.set(name, { from: found.installed, to: found.target, newest: found.newest, registry: found.registry, blocked: found.blocked, phase: "idle" });
  }
  async function check() {
    if (dead || checking) return;
    checking = true;
    try {
      for (const name of [...names]) await checkOne(name);
    } finally {
      checking = false;
    }
    render();
    schedule(CHECK_EVERY_MS);
  }
  async function install(name) {
    const row = rows.get(name);
    Object.assign(row, { phase: "running", msg: "" });
    render();
    const result = await api2.update(name, row.to, row.registry);
    if (!result.ok) Object.assign(row, { phase: "error", msg: result.message });
    else {
      Object.assign(row, { from: row.to, phase: result.restart ? "restart" : "done", canRestart: result.restart && await restart.supported() });
      if (result.restart) open = true;
    }
    render();
  }
  function update(name) {
    const row = rows.get(name);
    if (row && (row.phase === "idle" || row.phase === "error") && !row.blocked) return install(name);
  }
  async function updateAll() {
    var _a;
    const queue = [...rows].filter(([, r]) => (r.phase === "idle" || r.phase === "error") && !r.blocked).map(([n]) => n);
    for (const n of queue) rows.get(n).phase = "queued";
    open = true;
    render();
    for (const n of queue) if (((_a = rows.get(n)) == null ? void 0 : _a.phase) === "queued") await install(n);
  }
  async function restartNow() {
    const waiting = [...rows.values()].filter((r) => r.phase === "restart");
    for (const r of waiting) Object.assign(r, { phase: "restarting", msg: "" });
    render();
    const result = await restart.run();
    if (result.ok) return reload();
    for (const r of waiting) Object.assign(r, { phase: "restart", msg: result.message });
    render();
  }
  function dismiss(name) {
    var _a;
    const row = rows.get(name);
    dismissed.add(name, (_a = row.to) != null ? _a : row.newest);
    rows.delete(name);
    render();
  }
  function dismissAll() {
    var _a;
    for (const [name, row] of [...rows]) if (row.phase === "idle") {
      dismissed.add(name, (_a = row.to) != null ? _a : row.newest);
      rows.delete(name);
    }
    render();
  }
  return {
    names,
    rows,
    check,
    render,
    add(name) {
      names.add(name);
      schedule(FIRST_CHECK_MS);
    },
    // A plugin being updated unloads and reloads itself: keep its row so the queue survives that.
    remove(name) {
      var _a;
      names.delete(name);
      if (((_a = rows.get(name)) == null ? void 0 : _a.phase) === "idle") rows.delete(name);
      render();
    },
    /** Another place that shows the overview (the Plugins page tab). Returns the remover. */
    addView(v) {
      views.add(v);
      render();
      return () => {
        views.delete(v);
        v.destroy();
      };
    },
    destroy() {
      dead = true;
      clearTimeout(timer);
      indicator(false);
      for (const v of views) v.destroy();
    }
  };
}

// node_modules/dsh-update-kit/src/pluginsTab.js
var import_react8 = require("react");
function makeUpdatesTab(kit) {
  return function UpdatesTab() {
    const ref = (0, import_react8.useRef)(null);
    (0, import_react8.useEffect)(() => {
      const view = createInlineView(ref.current);
      return kit.addView(view);
    }, []);
    return (0, import_react8.createElement)("div", { ref, className: "dsk2-tab", style: { padding: "8px 4px" } });
  };
}
function registerTab(ctx, Tab) {
  return ctx.slots.inject("plugins.tab", () => ctx.slots.register({ name: "plugins.tab", id: TAB_ID, order: 5, label: () => "Updates" }, Tab));
}

// node_modules/dsh-update-kit/src/restart.js
var RESTART_ROUTE = "api/dsh-update-kit/restart";
var WAIT_TRIES = 120;
function createRestart(fetchFn = (...a) => fetch(...a), sleep = (ms) => new Promise((r) => setTimeout(r, ms))) {
  const info = async () => {
    try {
      const r = await fetchFn(RESTART_ROUTE, { cache: "no-store" });
      return r.ok ? await r.json() : null;
    } catch {
      return null;
    }
  };
  return {
    /** Does the host half exist and know how to restart this dsh? */
    supported: async () => {
      var _a;
      return ((_a = await info()) == null ? void 0 : _a.supported) === true;
    },
    /** Restart, then wait until a server with a different boot id answers. Resolves { ok, message? }. */
    async run() {
      var _a;
      const before = await info();
      let res;
      try {
        res = await fetchFn(RESTART_ROUTE, { method: "POST" });
      } catch (e) {
        return { ok: false, message: e.message };
      }
      if (!res.ok) return { ok: false, message: (_a = (await res.json().catch(() => ({}))).error) != null ? _a : `HTTP ${res.status}` };
      for (let i = 0; i < WAIT_TRIES; i++) {
        await sleep(1e3);
        const now = await info();
        if ((now == null ? void 0 : now.boot) && now.boot !== (before == null ? void 0 : before.boot)) return { ok: true };
      }
      return { ok: false, message: "dsh did not come back within 2 minutes" };
    }
  };
}

// node_modules/dsh-update-kit/src/triggers.js
var PLUGINS_ICON = 'svg[data-icon^="dsw-icon-plugin-pinwheel"]';
function installRefreshTriggers(check, doc = document, now = Date.now) {
  let last = 0;
  const run = (gap) => {
    const t = now();
    if (t - last >= gap) {
      last = t;
      check();
    }
  };
  const onClick = (e) => {
    var _a, _b, _c;
    const row = (_b = (_a = e.target) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, 'button, a, [role="button"]');
    if ((_c = row == null ? void 0 : row.querySelector) == null ? void 0 : _c.call(row, PLUGINS_ICON)) run(CLICK_REFRESH_GAP_MS);
  };
  const onVisible = () => {
    if (doc.visibilityState === "visible") run(FOCUS_REFRESH_GAP_MS);
  };
  doc.addEventListener("click", onClick, true);
  doc.addEventListener("visibilitychange", onVisible);
  return () => {
    doc.removeEventListener("click", onClick, true);
    doc.removeEventListener("visibilitychange", onVisible);
  };
}

// node_modules/dsh-update-kit/src/index.js
function registerUpdateNotice(ctx, packageName) {
  var _a, _b, _c;
  const manager = (_a = ctx == null ? void 0 : ctx.remote) == null ? void 0 : _a.pluginManager;
  if (typeof document === "undefined" || !manager) return () => {
  };
  const shared = (_c = window[_b = GLOBAL_KEY]) != null ? _c : window[_b] = createShared();
  shared.providers.set(packageName, manager);
  shared.ctxs.set(packageName, ctx);
  shared.kit.add(packageName);
  claimTab(shared, packageName, ctx);
  return () => {
    shared.providers.delete(packageName);
    shared.ctxs.delete(packageName);
    shared.kit.remove(packageName);
    if (shared.kit.names.size === 0) {
      shared.off();
      shared.kit.destroy();
      delete window[GLOBAL_KEY];
    }
  };
}
function createShared() {
  const providers = /* @__PURE__ */ new Map();
  const api2 = createApi(() => {
    var _a;
    return (_a = providers.values().next().value) != null ? _a : null;
  });
  const kit = createKit({ api: api2, restart: createRestart(), dismissed: createDismissed(), view: createCard(), indicator: createIndicator() });
  const shared = { kit, providers, ctxs: /* @__PURE__ */ new Map(), tabOwner: null, Tab: makeUpdatesTab(kit) };
  shared.off = installRefreshTriggers(() => kit.check());
  return shared;
}
function claimTab(shared, name, ctx) {
  if (shared.tabOwner) return;
  shared.tabOwner = name;
  try {
    ctx.effect(() => {
      const off = registerTab(ctx, shared.Tab);
      return () => {
        off == null ? void 0 : off();
        if (shared.tabOwner !== name) return;
        shared.tabOwner = null;
        queueMicrotask(() => {
          for (const [n, c] of shared.ctxs) {
            claimTab(shared, n, c);
            if (shared.tabOwner) break;
          }
        });
      };
    }, "dsh-update-kit: Updates tab");
  } catch {
    shared.tabOwner = null;
  }
}

// src/client/index.tsx
var inject = ["slots", "locale", "remote", "remote:pluginManager"];
function apply(ctx) {
  ctx.effect(() => registerUpdateNotice(ctx, "dsh-connectors"), "dsh-connectors: update notice");
  registerConnectorsUi(ctx);
}

return module.exports;
}});
