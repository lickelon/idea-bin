'use client';

import {
  cloneElement,
  isValidElement,
  useId,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';

type HoverTooltipProps = {
  content: string;
  children: ReactNode;
};

export default function HoverTooltip({
  content,
  children,
}: HoverTooltipProps) {
  const tooltipId = useId();

  if (!isValidElement(children)) {
    return children;
  }

  const child = children as ReactElement<HTMLAttributes<HTMLElement>>;
  const describedBy = [
    child.props['aria-describedby'],
    tooltipId,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className="hover-tooltip">
      {cloneElement(child, {
        'aria-describedby': describedBy,
      })}
      <span className="hover-tooltip-bubble" id={tooltipId} role="tooltip">
        {content}
      </span>
    </span>
  );
}
