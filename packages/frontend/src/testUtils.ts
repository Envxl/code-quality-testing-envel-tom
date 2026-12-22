import { act } from 'react';
import { createRoot } from 'react-dom/client';
import type { ReactElement } from 'react';

global.IS_REACT_ACT_ENVIRONMENT = true;

export const render = (element: ReactElement) => {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);

  act(() => root.render(element));

  return {
    container,
    unmount: () => {
      act(() => root.unmount());
      container.remove();
    }
  };
};

export const change = (element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: string) => {
  const setter = Object.getOwnPropertyDescriptor(element.constructor.prototype, 'value')?.set;
  if (!setter) throw new Error('Element does not expose a value setter');
  act(() => {
    setter.call(element, value);
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  });
};

export const click = (element: Element | null) => {
  if (!element) throw new Error('Clickable element not found');
  act(() => element.dispatchEvent(new MouseEvent('click', { bubbles: true })));
};

export const submit = (form: HTMLFormElement) => {
  act(() => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
};

export const flushPromises = async () => {
  await act(async () => {
    await Promise.resolve();
  });
};
