import jQuery from "jquery";

// Make jQuery global for legacy plugins
(window as any).jQuery = jQuery;
(window as any).$ = jQuery;

export default jQuery;
