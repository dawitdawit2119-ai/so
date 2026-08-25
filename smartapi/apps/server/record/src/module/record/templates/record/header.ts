export const header = `<div style="width:100%;margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;">
<div style="{{style sections.header.style}}">
    {{#if header}}
    {{#if sections.header.imageFit}}
    <img src="{{header}}" alt="" style="display:block;width:{{sections.header.imageWidth}};height:{{sections.header.imageHeight}};object-fit:{{sections.header.imageFit}};object-position:{{sections.header.imagePosition}};box-sizing:border-box;" />
    {{else}}
    <img src="{{header}}" alt="" style="display:block;width:{{sections.header.imageWidth}};height:auto;max-height:{{sections.header.imageMaxHeight}};box-sizing:border-box;" />
    {{/if}}
    {{else}}
    <div style="height:{{sections.header.imageHeight}};"></div>
    {{/if}}
</div>
</div>`;
