import { TagEditor } from "@workspace/ui";

import { WidgetComponent } from "../types";

export interface TagEditorWidgetProps {
  placeholder?: string;
}

export const TagEditorWidget: WidgetComponent<
  "array",
  TagEditorWidgetProps
> = ({ field, controlProps, widgetProps }) => {
  return (
    <TagEditor
      name={field.name || controlProps.name}
      placeholder={widgetProps?.placeholder}
      value={controlProps.value as string[]}
      onChange={controlProps.onChange}
      onBlur={controlProps.onBlur}
    />
  );
};
