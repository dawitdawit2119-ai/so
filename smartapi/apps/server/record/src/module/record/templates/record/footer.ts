export const footer = `<div style="width:100%;margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;">
<div style="{{style sections.footer.style}}">
<table style="width:100%;border-collapse:collapse;margin:0;padding:0;border:0;">
<tr>
    <td style="padding:0;margin:0;border:0;vertical-align:bottom;line-height:0;font-size:0;">
        {{#if footer}}
        {{#if sections.footer.imageFit}}
        <img src="{{footer}}" alt="" style="display:block;width:{{sections.footer.imageWidth}};height:{{sections.footer.imageHeight}};object-fit:{{sections.footer.imageFit}};object-position:{{sections.footer.imagePosition}};box-sizing:border-box;" />
        {{else}}
        <img src="{{footer}}" alt="" style="display:block;width:{{sections.footer.imageWidth}};height:auto;max-height:{{sections.footer.imageMaxHeight}};box-sizing:border-box;" />
        {{/if}}
        {{/if}}
    </td>
    {{#if qrBase64}}
    <td style="padding:0 0 0 8px;margin:0;border:0;vertical-align:bottom;width:1%;white-space:nowrap;line-height:0;font-size:0;">
        <img src="{{qrBase64}}" alt="" style="display:block;height:{{sections.footer.imageHeight}};width:auto;object-fit:contain;" />
    </td>
    {{/if}}
</tr>
</table>
</div>
</div>`;
