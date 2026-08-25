// Type declarations for external modules

declare module '@tiptap/react' {
  export * from '@tiptap/react';
}

declare module '@tiptap/starter-kit' {
  export * from '@tiptap/starter-kit';
}

declare module '@tiptap/extension-underline' {
  export * from '@tiptap/extension-underline';
}

declare module '@tiptap/extension-link' {
  export * from '@tiptap/extension-link';
}

declare module '@tiptap/extension-text-align' {
  export * from '@tiptap/extension-text-align';
}

declare module '@tiptap/extension-image' {
  export * from '@tiptap/extension-image';
}

declare module '@tiptap/extension-color' {
  export * from '@tiptap/extension-color';
}

declare module '@tiptap/extension-text-style' {
  export * from '@tiptap/extension-text-style';
}

declare module '@tiptap/extension-highlight' {
  export * from '@tiptap/extension-highlight';
}

declare module '@onlyoffice/document-editor-react' {
  export * from '@onlyoffice/document-editor-react';
}

declare module '@radix-ui/react-slider' {
  import * as React from 'react';
  
  namespace SliderPrimitive {
    const Root: React.ForwardRefExoticComponent<any>;
    const Track: React.ForwardRefExoticComponent<any>;
    const Range: React.ForwardRefExoticComponent<any>;
    const Thumb: React.ForwardRefExoticComponent<any>;
  }
  
  export = SliderPrimitive;
}

declare module '@radix-ui/react-toggle-group' {
  import * as React from 'react';
  
  namespace ToggleGroupPrimitive {
    const Root: React.ForwardRefExoticComponent<any>;
    const Item: React.ForwardRefExoticComponent<any>;
  }
  
  export = ToggleGroupPrimitive;
}
