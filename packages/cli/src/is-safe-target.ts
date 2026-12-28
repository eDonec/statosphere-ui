import path from "node:path";

export function isSafeTarget(targetPath: string, cwd: string): boolean {
  if (targetPath.includes("\0")) {
    return false;
  }

  let decodedPath: string;
  try {
    decodedPath = targetPath;
    let prevPath = "";
    while (decodedPath !== prevPath && decodedPath.includes("%")) {
      prevPath = decodedPath;
      decodedPath = decodeURIComponent(decodedPath);
    }
  } catch {
    return false;
  }

  const normalizedTarget = path.normalize(decodedPath.replace(/\\/g, "/"));
  const normalizedRoot = path.normalize(cwd);

  const hasPathTraversal = (path: string) => {
    const withoutBrackets = path.replace(/\[\.\.\..*?\]/g, "");
    return withoutBrackets.includes("..");
  };

  if (hasPathTraversal(normalizedTarget) || hasPathTraversal(decodedPath) || hasPathTraversal(targetPath)) {
    return false;
  }

  const cleanPath = (path: string) => path.replace(/\[\.\.\..*?\]/g, "");
  const cleanTarget = cleanPath(targetPath);
  const cleanDecoded = cleanPath(decodedPath);

  const suspiciousPatterns = [/\.\.[/\\]/, /[/\\]\.\./, /\.\./, /\.\.%/, /\x00/, /[\x01-\x1f]/];

  if (suspiciousPatterns.some((pattern) => pattern.test(cleanTarget) || pattern.test(cleanDecoded))) {
    return false;
  }

  if (
    (targetPath.includes("~") || decodedPath.includes("~")) &&
    (targetPath.includes("../") || decodedPath.includes("../"))
  ) {
    return false;
  }

  const driveLetterRegex = /^[a-zA-Z]:[/\\]/;
  if (driveLetterRegex.test(decodedPath)) {
    if (process.platform === "win32") {
      return decodedPath.toLowerCase().startsWith(cwd.toLowerCase());
    }
    return false;
  }

  if (path.isAbsolute(normalizedTarget)) {
    return normalizedTarget.startsWith(normalizedRoot + path.sep);
  }

  const resolvedPath = path.resolve(normalizedRoot, normalizedTarget);
  return resolvedPath.startsWith(normalizedRoot + path.sep) || resolvedPath === normalizedRoot;
}
