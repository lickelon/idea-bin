'use client';

import type { LucideIcon } from 'lucide-react';
import HoverTooltip from '@/src/components/hover-tooltip';

type MetricChipProps = {
  active?: boolean;
  ariaLabel: string;
  disabled?: boolean;
  fillWhenActive?: boolean;
  icon: LucideIcon;
  onClick?: () => void;
  pressed?: boolean;
  tooltip: string;
  value: number | string;
  variant: 'detail' | 'list';
};

function getChipClassName(
  variant: MetricChipProps['variant'],
  active: boolean,
  interactive: boolean,
) {
  const classes = [variant === 'detail' ? 'detail-chip' : 'idea-stat-chip'];

  if (variant === 'detail' && !interactive) {
    classes.push('muted');
  }

  if (interactive) {
    classes.push(
      variant === 'detail' ? 'detail-chip-button' : 'idea-stat-button',
    );
  }

  if (active) {
    classes.push('active');
  }

  return classes.join(' ');
}

export default function MetricChip({
  active = false,
  ariaLabel,
  disabled = false,
  fillWhenActive = false,
  icon: Icon,
  onClick,
  pressed,
  tooltip,
  value,
  variant,
}: MetricChipProps) {
  const interactive = Boolean(onClick);
  const className = getChipClassName(variant, active, interactive);
  const iconProps =
    variant === 'detail'
      ? { className: 'detail-chip-icon' }
      : { size: 15 as const };

  const icon = fillWhenActive ? (
    <Icon
      aria-hidden="true"
      fill={active ? 'currentColor' : 'none'}
      {...iconProps}
    />
  ) : (
    <Icon aria-hidden="true" {...iconProps} />
  );

  const content = (
    <>
      {icon}
      <span>{value}</span>
    </>
  );

  if (interactive && onClick) {
    return (
      <HoverTooltip content={tooltip}>
        <button
          aria-label={ariaLabel}
          aria-pressed={pressed}
          className={className}
          disabled={disabled}
          onClick={onClick}
          type="button"
        >
          {content}
        </button>
      </HoverTooltip>
    );
  }

  return (
    <HoverTooltip content={tooltip}>
      <span aria-label={ariaLabel} className={className}>
        {content}
      </span>
    </HoverTooltip>
  );
}
