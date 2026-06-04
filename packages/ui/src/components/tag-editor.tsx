"use client";

import {
  ChangeEvent,
  KeyboardEvent,
  ComponentProps,
  useState,
  useCallback,
  useId,
  useEffect,
} from "react";
import { Tag } from "./tag";
import { Input } from "./input";

export interface TagEditorProps
  extends Omit<ComponentProps<"input">, "value" | "onChange" | "type"> {
  /** List of tag values */
  value?: string[];
  /** Callback to be executed when an addition or removal of a tag from the list of tag values occurs */
  onChange?: (tags: string[]) => void;
  /** Callback to be executed when changes occur in the input field */
  onInputChange?: (v: string) => void;
}

/**
 * Tag Editor component is an input component to work with string arrays like tags.
 */
export const TagEditor = ({
  placeholder,
  value = [],
  onChange,
  onInputChange,
  onKeyDown,
  className,
  ...props
}: TagEditorProps) => {
  const [inputValue, setInputValue] = useState("");
  const id = useId();
  /** controlled vs uncontrolled mode */
  const isControlled = value !== undefined;

  /** Internal state only for uncontrolled mode */
  const [internalValues, setInternalValues] = useState<string[]>(value ?? []);

  /** Determine active source of truth */
  const tags = isControlled ? value! : internalValues;

  /** Keep internal uncontrolled state in sync when external value changes */
  useEffect(() => {
    if (isControlled) return;
    setInternalValues(value ?? []);
  }, [isControlled, value]);

  /** Safely update tags whether controlled or uncontrolled */
  const updateTags = useCallback(
    (next: string[]) => {
      if (!isControlled) setInternalValues(next);
      onChange?.(next);
    },
    [isControlled, onChange]
  );

  /** Commit tag from buffer */
  const commitTag = useCallback(
    (raw: string) => {
      const currentValue = raw.trim();
      if (!currentValue) return;
      updateTags([...tags, currentValue]);
      setInputValue("");
    },
    [tags, updateTags]
  );

  /** Handle input changes */
  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      const last = val[val.length - 1];

      if (last === ",") {
        commitTag(val.slice(0, -1));
      } else {
        setInputValue(val);
      }

      onInputChange?.(val);
    },
    [commitTag, onInputChange, setInputValue]
  );

  /** Handle to respond to onKeyDown events and for Enter key */
  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      switch (e.key) {
        case "Enter": {
          e.preventDefault();
          commitTag(e.currentTarget.value);
          break;
        }
        default:
          break;
      }
      onKeyDown?.(e);
    },
    [commitTag, onKeyDown]
  );

  /** Handler to remove a tag by index */
  const handleRemove = useCallback(
    (index: number) => {
      const updated = tags.filter((_, i) => i !== index);
      updateTags(updated);
    },
    [tags, updateTags]
  );

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className || ""}`}>
      {tags.length > 0 && (
        <section className="flex flex-wrap items-center gap-2">
          {tags.map((tag, i) => (
            <Tag
              key={`${tag}-${i}-${id}`}
              label={tag}
              onRemove={() => handleRemove(i)}
            />
          ))}
        </section>
      )}

      <Input
        type="text"
        placeholder={placeholder || "tag1, tag2 (Enter or ',' to add)"}
        value={inputValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        {...props}
      />
    </div>
  );
};
