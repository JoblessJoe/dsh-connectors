// Styles: layout only. Colors, radii and type come from dsh tokens.
const CSS = `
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
`

export function ensureStyles() {
  if (document.getElementById('dsh-connectors-css')) return
  const style = document.createElement('style')
  style.id = 'dsh-connectors-css'
  style.textContent = CSS
  document.head.appendChild(style)
}
