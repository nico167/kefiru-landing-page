const { execFileSync } = require("child_process");
const path = require("path");

const zip = path.resolve("KÉFIRÚ_Landing_Page.zip");
execFileSync("tar", ["-a", "-c", "-f", zip,
  "index.html", "README.md", "css", "js", "assets"
], { stdio: "inherit" });
console.log(`ZIP generado: ${zip}`);
