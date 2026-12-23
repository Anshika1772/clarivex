import React from "react";

interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(({ className, ...props }, ref) => (
  <label ref={ref} className={`block text-sm font-medium text-slate-700 mb-1.5 ${className ?? ""}`} {...props} />
));
Label.displayName = "Label";

export const Separator = React.forwardRef<HTMLHRElement, React.HTMLAttributes<HTMLHRElement>>(
  ({ className, ...props }, ref) => (
    <hr
      ref={ref}
      className={`border-t border-slate-200 my-6 ${className ?? ""}`}
      {...props}
    />
  ),
);
Separator.displayName = "Separator";
