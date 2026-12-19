// Native touch sliders may emit input at touchstart, even on a vertical scroll.
// Keep the thumb, drawing and undo history still until a tap or horizontal drag.
function bindRange(input, update) {
  let contact = null;
  input.onpointerdown = (e) => {
    if (e.isPrimary && e.pointerType === "touch")
      contact = { id: e.pointerId, x: e.clientX, y: e.clientY, initial: input.value };
  };
  input.oninput = () => {
    if (!contact) return update();
    contact.pending = input.value;
    input.value = contact.initial;
  };
  const commit = (e) => {
    if (e.pointerId !== contact?.id) return;
    const { pending } = contact;
    contact = null;
    if (pending !== undefined && input.value !== pending) {
      input.value = pending;
      update();
    }
  };
  input.onpointerup = commit;
  input.onpointermove = (e) => {
    if (e.pointerId !== contact?.id) return;
    const dx = Math.abs(e.clientX - contact.x);
    if (dx > 7 && dx > Math.abs(e.clientY - contact.y)) commit(e);
  };
  input.onpointercancel = (e) => {
    if (e.pointerId === contact?.id) contact = null;
  };
}
