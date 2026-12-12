const data = require("../../docs/requirements/CONTENT_CATALOG.json");
require("fs").writeFileSync(
  "public/index.json",
  JSON.stringify({
    items: data.map(({ id, titleJa, publication, sectionJa }) => [
      id,
      titleJa,
      publication,
      sectionJa,
    ]),
    aliases: require("../../docs/requirements/DISCOVERY.json").retired,
  }),
);
