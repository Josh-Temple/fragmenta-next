// The public release deliberately excludes some of the historical test matrix.
import {readFileSync} from "node:fs";
import {buildRecipes} from "./pages.mjs";
const read=name=>JSON.parse(readFileSync(new URL("../../"+name+".json",import.meta.url)));
const catalog=read("docs/requirements/CONTENT_CATALOG");
export const published=read("dist/recipes");
export const specsFor=catalog=>Object.fromEntries(catalog
 .filter(x=>["composition","angles","poses"].includes(x.section))
 .map(x=>[x.id,x.promptSpec]));
export const recipes=buildRecipes({...specsFor(catalog),...published.specs},catalog,read("docs/requirements/DISCOVERY"));
