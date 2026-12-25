// The link carries the mechanic's id: ?id=<uuid>. Only a real id is used.
var id = new URLSearchParams(location.search).get('id') || '';
if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
  var deepLink = 'saxelosno://owner/mechanic/' + id;
  document.getElementById('open').href = deepLink;
  // Try the app straight away; if it isn't installed, the page simply stays.
  location.href = deepLink;
}
