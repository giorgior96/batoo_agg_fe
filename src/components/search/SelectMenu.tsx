"use client";

import { ChevronDown } from "lucide-react";
import type { CSSProperties, KeyboardEvent } from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

export type SelectMenuOption = {
  value: string;
  label: string;
  meta?: string;
};

type SelectMenuProps = {
  id?: string;
  name: string;
  options: SelectMenuOption[];
  defaultValue?: string;
  value?: string;
  placeholder: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  className?: string;
  onValueChange?: (value: string) => void;
};

export function SelectMenu({
  ariaLabel,
  ariaLabelledBy,
  className,
  defaultValue = "",
  id,
  name,
  onValueChange,
  options,
  placeholder,
  value,
}: SelectMenuProps) {
  const generatedId = useId();
  const triggerId = id ?? `${generatedId}-trigger`;
  const listboxId = `${triggerId}-listbox`;
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const selectedValue = isControlled ? value : internalValue;
  const selectedOption = useMemo(() => options.find((option) => option.value === selectedValue), [options, selectedValue]);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === selectedValue)
  );
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const [position, setPosition] = useState<CSSProperties>({});
  const rootRef = useRef<HTMLDivElement>(null);
  const hiddenInputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!open) return;
    const currentRoot = rootRef.current;

    function updatePosition() {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const menuWidth = Math.min(window.innerWidth - 24, Math.max(rect.width, 236));
      const left = Math.min(Math.max(12, rect.left), window.innerWidth - menuWidth - 12);
      const estimatedHeight = Math.min(312, Math.max(48, options.length * 44 + 10));
      const below = window.innerHeight - rect.bottom;
      const openAbove = below < Math.min(estimatedHeight, 220) && rect.top > estimatedHeight;
      setPosition({
        left: `${Math.round(left)}px`,
        top: `${Math.round(openAbove ? rect.top - estimatedHeight - 6 : rect.bottom + 6)}px`,
        width: `${Math.round(menuWidth)}px`,
      });
    }

    function closeOnOutsidePointer(event: PointerEvent) {
      if (!currentRoot?.contains(event.target as Node)) setOpen(false);
    }

    function closeOnEscape(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    const frame = window.requestAnimationFrame(() => {
      optionRefs.current[Math.max(0, activeIndex)]?.focus({ preventScroll: true });
    });

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [activeIndex, open, options.length]);

  function selectValue(nextValue: string) {
    if (hiddenInputRef.current) hiddenInputRef.current.value = nextValue;
    if (!isControlled) setInternalValue(nextValue);
    setOpen(false);
    onValueChange?.(nextValue);
    triggerRef.current?.focus({ preventScroll: true });
  }

  function openMenu(nextIndex = selectedIndex) {
    setActiveIndex(nextIndex);
    setOpen(true);
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenu(selectedIndex);
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu(Math.max(0, selectedIndex - 1));
    }
  }

  function handleListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
      return;
    }

    const lastIndex = options.length - 1;
    let nextIndex = activeIndex;

    if (event.key === "ArrowDown") nextIndex = Math.min(lastIndex, activeIndex + 1);
    if (event.key === "ArrowUp") nextIndex = Math.max(0, activeIndex - 1);
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = lastIndex;

    if (nextIndex !== activeIndex) {
      event.preventDefault();
      setActiveIndex(nextIndex);
      optionRefs.current[nextIndex]?.focus({ preventScroll: true });
    }
  }

  return (
    <div ref={rootRef} className={className ? `select-menu ${className}` : "select-menu"}>
      <input ref={hiddenInputRef} type="hidden" name={name} value={selectedValue ?? ""} readOnly />
      <button
        ref={triggerRef}
        id={triggerId}
        className="select-menu__trigger"
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className={selectedOption ? "select-menu__value" : "select-menu__value select-menu__value--placeholder"}>{selectedOption?.label ?? placeholder}</span>
        <ChevronDown className="select-menu__chevron" size={16} aria-hidden="true" />
      </button>
      {open ? (
        <div id={listboxId} className="select-menu__popover" role="listbox" aria-labelledby={triggerId} style={position} onKeyDown={handleListKeyDown}>
          {options.map((option, index) => (
            <button
              key={option.value || "__empty"}
              ref={(node) => {
                optionRefs.current[index] = node;
              }}
              className="select-menu__option"
              type="button"
              role="option"
              aria-selected={option.value === selectedValue}
              onClick={() => selectValue(option.value)}
              onFocus={() => setActiveIndex(index)}
            >
              <span>{option.label}</span>
              {option.meta ? <small>{option.meta}</small> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
