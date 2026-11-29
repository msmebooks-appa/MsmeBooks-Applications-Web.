import React, { forwardRef } from 'react';

// AnimatePresence renders children without animation overhead
export const AnimatePresence: React.FC<{
  children?: React.ReactNode;
  mode?: string;
  initial?: boolean;
}> = ({ children }) => {
  return <>{children}</>;
};

export const MotionConfig: React.FC<{
  children?: React.ReactNode;
  reducedMotion?: string;
  transition?: any;
}> = ({ children }) => {
  return <>{children}</>;
};

export const LayoutGroup: React.FC<{
  children?: React.ReactNode;
  id?: string;
  inherit?: boolean | string;
}> = ({ children }) => {
  return <>{children}</>;
};

export const LazyMotion: React.FC<{
  children?: React.ReactNode;
  features?: any;
  strict?: boolean;
}> = ({ children }) => {
  return <>{children}</>;
};

export const domAnimation = {};
export const domMax = {};

export type Variants = Record<string, any>;
export type Transition = Record<string, any>;
export type PanInfo = {
  point: { x: number; y: number };
  delta: { x: number; y: number };
  offset: { x: number; y: number };
  velocity: { x: number; y: number };
};

export const useReducedMotion = () => false;

export const useMotionValue = (initial: any = 0) => ({
  get: () => initial,
  set: () => {},
  onChange: () => () => {},
  destroy: () => {},
});

export const useScroll = (_options?: any) => ({
  scrollY: useMotionValue(0),
  scrollX: useMotionValue(0),
  scrollYProgress: useMotionValue(0),
  scrollXProgress: useMotionValue(0),
});

export const useTransform = (
  _value: any,
  _inputRange?: any,
  outputRange?: any,
  _options?: any
) => {
  if (Array.isArray(outputRange) && outputRange.length > 0) {
    return outputRange[0];
  }
  return 0;
};

export const useSpring = (value: any = 0) => value;

export const useAnimation = () => ({
  start: () => Promise.resolve(),
  stop: () => {},
  set: () => {},
});

const MOTION_FILTER_KEYS = new Set([
  'initial',
  'animate',
  'exit',
  'transition',
  'variants',
  'whileHover',
  'whileTap',
  'whileFocus',
  'whileInView',
  'whileDrag',
  'viewport',
  'layout',
  'layoutId',
  'layoutDependency',
  'onAnimationComplete',
  'onAnimationStart',
  'drag',
  'dragConstraints',
  'dragElastic',
  'dragMomentum',
  'dragPropagation',
  'dragSnapToOrigin',
  'onDrag',
  'onDragEnd',
  'onDragStart',
  'custom',
  'transformTemplate',
]);

function resolveValue(val: any): any {
  if (val && typeof val === 'object' && typeof val.get === 'function') {
    return val.get();
  }
  return val;
}

function createMotionComponent(tag: string) {
  const Component = forwardRef<any, any>((props, ref) => {
    const cleanProps: Record<string, any> = {};

    for (const key of Object.keys(props)) {
      if (!MOTION_FILTER_KEYS.has(key)) {
        cleanProps[key] = props[key];
      }
    }

    if (props.style) {
      const {
        x,
        y,
        scale,
        scaleX,
        scaleY,
        rotate,
        rotateX,
        rotateY,
        rotateZ,
        ...restStyle
      } = props.style;

      const transforms: string[] = [];
      const resX = resolveValue(x);
      const resY = resolveValue(y);
      const resScale = resolveValue(scale);
      const resRotate = resolveValue(rotate);
      const resRotateX = resolveValue(rotateX);
      const resRotateY = resolveValue(rotateY);

      if (resX !== undefined) transforms.push(`translateX(${typeof resX === 'number' ? `${resX}px` : resX})`);
      if (resY !== undefined) transforms.push(`translateY(${typeof resY === 'number' ? `${resY}px` : resY})`);
      if (resScale !== undefined) transforms.push(`scale(${resScale})`);
      if (resRotate !== undefined) transforms.push(`rotate(${typeof resRotate === 'number' ? `${resRotate}deg` : resRotate})`);
      if (resRotateX !== undefined) transforms.push(`rotateX(${typeof resRotateX === 'number' ? `${resRotateX}deg` : resRotateX})`);
      if (resRotateY !== undefined) transforms.push(`rotateY(${typeof resRotateY === 'number' ? `${resRotateY}deg` : resRotateY})`);

      cleanProps.style = {
        ...restStyle,
        ...(transforms.length > 0 ? { transform: transforms.join(' ') } : {}),
      };
    }

    return React.createElement(tag, { ...cleanProps, ref });
  });

  Component.displayName = `motion.${tag}`;
  return Component;
}

const componentCache = new Map<string, any>();

export const motion: any = new Proxy(
  {},
  {
    get: (target, prop: string | symbol) => {
      if (
        typeof prop !== 'string' ||
        prop === 'then' ||
        prop === '$$typeof' ||
        prop === 'prototype' ||
        prop === '__esModule' ||
        prop === 'toString' ||
        prop === 'valueOf' ||
        prop === 'constructor'
      ) {
        return Reflect.get(target, prop);
      }
      if (!componentCache.has(prop)) {
        componentCache.set(prop, createMotionComponent(prop));
      }
      return componentCache.get(prop);
    },
  }
);

export const m = motion;
export default motion;
