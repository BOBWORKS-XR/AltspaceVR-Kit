export function boardElement(className: string, markup = ""): HTMLElement {
  const element = document.createElement("div");
  element.className = className;
  if (markup) element.innerHTML = markup;
  return element;
}

export function boardText(element: HTMLElement, value: string): void {
  if (element.textContent !== value) element.textContent = value;
}

export function boardHidden(element: HTMLElement, hidden: boolean): void {
  if (element.hidden !== hidden) element.hidden = hidden;
}

export function boardPicture(element: HTMLElement, file: string): void {
  if (element.dataset.file === file) return;
  element.dataset.file = file;
  element.style.backgroundImage = `url(${JSON.stringify(file)})`;
}

export function boardClass(element: HTMLElement, name: string, enabled: boolean): void {
  if (element.classList.contains(name) !== enabled) element.classList.toggle(name, enabled);
}

export function boardStyle(element: HTMLElement, name: string, value: string): void {
  if (element.style.getPropertyValue(name) !== value) element.style.setProperty(name, value);
}
