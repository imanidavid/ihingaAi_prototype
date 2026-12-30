// The same as jsx-runtime.ts, for `npm run dev`.
import * as React from 'react/jsx-dev-runtime';
import { translateProps } from './translateProps';

type JsxDEV = (type: unknown, props: unknown, ...rest: unknown[]) => unknown;
const reactJsxDEV = (React as unknown as { jsxDEV: JsxDEV }).jsxDEV;

export const Fragment = React.Fragment;
export const jsxDEV: JsxDEV = (type, props, ...rest) => reactJsxDEV(type, translateProps(type, props), ...rest);
