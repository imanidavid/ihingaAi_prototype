// React's JSX, with every text translated on its way to the page (see translate.ts).
// vite.config.ts points `jsxImportSource` here. A file that must stay in English starts with
// `/** @jsxImportSource react */`.
import * as React from 'react/jsx-runtime';
import { translateProps } from './translateProps';

export const Fragment = React.Fragment;
export const jsx: typeof React.jsx = (type, props, key) => React.jsx(type, translateProps(type, props), key);
export const jsxs: typeof React.jsxs = (type, props, key) => React.jsxs(type, translateProps(type, props), key);
