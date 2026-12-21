export const url = `${ababilEditorData?.root}${ababilEditorData?.wpVersionString}ababil-videos`;

export default function ($element) {
  $element.select2({
    ajax: {
      url,
      dataType: "json",
      headers: {
        "X-WP-Nonce": ababilEditorData.nonce,
      },
      data: function (params) {
        return {
          search: params.term,
        };
      },
      processResults: function (data) {
        return {
          results: jQuery.map(data, function (obj) {
            return { id: obj.id, text: obj?.title || "Untitled Video" };
          }),
        };
      },
    },
  });
}
