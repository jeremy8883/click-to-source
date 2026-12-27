// Inside a shadow root, so the app's CSS doesn't reach these.
export const styles = `
:host {
  all: initial;
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  pointer-events: none;
  font: 13px/1.4 ui-sans-serif, system-ui, sans-serif;
}
.box {
  position: fixed;
  box-sizing: border-box;
  border: 2px solid #4c8dff;
  background: rgb(76 141 255 / 0.12);
  border-radius: 2px;
}
.box-label {
  position: absolute;
  left: -2px;
  bottom: 100%;
  padding: 1px 6px;
  background: #4c8dff;
  color: white;
  font: 12px/1.5 ui-monospace, monospace;
  white-space: nowrap;
  border-radius: 2px 2px 0 0;
}
.menu {
  position: fixed;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  min-width: 260px;
  max-width: min(560px, calc(100vw - 16px));
  max-height: calc(100vh - 16px);
  background: #1f2329;
  color: #e6e8eb;
  border: 1px solid #3a3f47;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.35);
  overflow: hidden;
}
.list {
  overflow-y: auto;
  padding: 4px;
}
.row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
}
.row.selected {
  background: #2f5fb3;
}
.name {
  font-family: ui-monospace, monospace;
  white-space: nowrap;
}
.where {
  color: #9aa3ad;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.row.selected .where {
  color: #dbe6fb;
}
.hint {
  padding: 6px 12px;
  border-top: 1px solid #3a3f47;
  color: #9aa3ad;
  font-size: 12px;
}
`
