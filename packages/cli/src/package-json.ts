export interface PackageJson {
  [key: string]: any;
  name?: string;
  version?: string;
  type?: string;
  private?: boolean;
  statosphere?: boolean;
  scripts?: Record<string, string>;
  dependencies?: Partial<Record<string, string>>;
  devDependencies?: Partial<Record<string, string>>;
  optionalDependencies?: Partial<Record<string, string>>;
  peerDependencies?: Partial<Record<string, string>>;
  workspaces?: string[] | { packages?: string[] };
  exports?: any;
  imports?: Record<string, any>;
  packageManager?: string;
}
